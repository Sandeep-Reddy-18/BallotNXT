import time
import uuid
import os
import sys
import subprocess
import json
from flask import Blueprint, request, jsonify, render_template, make_response
from flask_jwt_extended import create_access_token, set_access_cookies, unset_jwt_cookies
from app import bcrypt, socketio
from ..models import read_json_safely  

auth_bp = Blueprint('auth_bp', __name__)

login_transactions = {}
EXPIRATION_TIME = 60  

def cleanup_transactions():
    current_time = time.time()
    expired_ids = [
        tid for tid, data in login_transactions.items() 
        if current_time - data.get('created_at', 0) > EXPIRATION_TIME
    ]
    for tid in expired_ids:
        del login_transactions[tid]

def get_user_from_json(user_type, user_id):
    data = read_json_safely("data.json")
    if not data: return None

    if user_type == 'employee':
        emp_record = next((e for e in data.get('employees', []) if e['eci_id'] == user_id), None)
        if not emp_record: return None    
        dept_id = emp_record['department_id']
        dept_name = next((d['name'] for d in data.get('departments', []) if d['id'] == dept_id), "Unknown")
        
        voter_id = emp_record['voter_id']
        voter_rec = next((v for v in data.get('voters', []) if v['id'] == voter_id), None)
        
        return {
            "id": str(emp_record['id']),
            "name": voter_rec['name'] if voter_rec else "Official",
            "department": dept_name,    
            "biometric_thumb": voter_rec.get('biometric_thumb') if voter_rec else None
        }

    else:
        voter_rec = next((v for v in data.get('voters', []) if v['epic_id'] == user_id), None)
        if not voter_rec: return None
        return {
            "id": str(voter_rec['id']),
            "name": voter_rec['name'],
            "department": "Voter",
            "password_hash": voter_rec['password_hash'],
            "biometric_thumb": voter_rec.get('biometric_thumb')
        }

def perform_biometric_match(user_type, user_id, client_fp):
    print(f"Performing Biometric Match for {user_id} ({user_type})")
    user = get_user_from_json(user_type, user_id)
    if not user:
        return {'success': False, 'message': 'User not found in data.json'}, 404
    print("user:", user)
    stored_fp = user.get('biometric_thumb')
    if not stored_fp:
        return {'success': False, 'message': 'No registered fingerprint found for this user.'}, 404
    try:
        base_dir = os.path.abspath("biometric_lib")
        java_exec = "java"
        sep = ";" if sys.platform.startswith("win") else ":"
        
        secugen_jar = os.path.join(base_dir, "FDxSDKPro.jar")
        my_matcher_jar = os.path.join(base_dir, "FingerprintMatcher.jar")
        classpath = f"{my_matcher_jar}{sep}{secugen_jar}"

        command = [
            java_exec, 
            f"-Djava.library.path={base_dir}", 
            "-cp", classpath, 
            "Main", 
            stored_fp, 
            client_fp
        ]

        result = subprocess.run(command, capture_output=True, text=True, check=False)

        if "Fingerprints Matched!" in result.stdout:
            
            return {'success': True, 'message': "Authentication successful"}, 200
        elif "Fingerprints NOT Matched" in result.stdout:
            return {'success': False, 'message': "Biometrics did not match"}, 401
        else:
            err = result.stderr if result.stderr else "Unknown output from Java"
            print(f"Java Error: {err}")
            return {'success': False, 'message': "Biometric Engine Error"}, 500

    except FileNotFoundError:
        return {'success': False, 'message': "Java executable not found on server."}, 500
    except Exception as e:
        print(f"Python Subprocess Error: {e}")
        return {'success': False, 'message': str(e)}, 500
        
@auth_bp.route('/get-transaction-id', methods=['POST'])
def get_transaction_id():
    cleanup_transactions()
    data = request.get_json()
    if not data or not data.get('user_type') or not data.get('user_id'):
        return jsonify(success=False, message='User Type and User ID required.'), 400
    
    user = get_user_from_json(data['user_type'], data['user_id'])
    if not user:
        return jsonify(success=False, message='User ID not found in system.'), 404

    transaction_id = str(uuid.uuid4())
    login_transactions[transaction_id] = {
        "status": "pending", 
        "user_id": data.get('user_id'), 
        "user_type": data.get('user_type'), 
        "created_at": time.time()
    }
    return jsonify(success=True, transaction_id=transaction_id), 201

@auth_bp.route('/transaction-status/<string:transaction_id>', methods=['GET'])
def get_transaction_status(transaction_id):
    cleanup_transactions()
    transaction = login_transactions.get(transaction_id, {"status": "failed", "message": "Invalid/Expired ID"})
    if transaction.get("status") == "success":
        user = get_user_from_json(transaction['user_type'], transaction['user_id'])
        if user:
            additional_claims = {
                'id': user['id'],
                'name': user['name'],
                'department': user['department']
            }
            access_token = create_access_token(identity=user['id'], additional_claims=additional_claims)
            transaction['department'] = user['department']
            response = jsonify(transaction)
            set_access_cookies(response, access_token)
            del login_transactions[transaction_id]
            return response

    if transaction.get("status") == "failed":
        alert_data = {'message': f"Failed login attempt for: {transaction.get('user_id')}"}
        socketio.emit('failed_login_alert', alert_data, room='admins')
        try:
            del login_transactions[transaction_id]
        except:
            pass

    return jsonify(transaction)


@auth_bp.route('/biometric', methods=['POST'])
def mobile_verify_fingerprint():
    data = request.get_json()
    tid = data.get('transaction_id')
    client_fp = data.get('template') 
    print("received data:", data)

    if not tid or not client_fp:
        return jsonify(success=False, message="Missing data"), 400
    
    if tid not in login_transactions:
        return jsonify(success=False, message="Transaction expired"), 404

    trans = login_transactions[tid]
    res, status_code = perform_biometric_match(trans['user_type'], trans['user_id'], client_fp)
    print(res)
    if res['success']:
        print("success")
        login_transactions[tid]['status'] = 'success'
        login_transactions[tid]['message'] = 'verified'
        return jsonify(success=True, message="Verified")
    else:
        print("failed")
        login_transactions[tid]['status'] = 'failed'
        login_transactions[tid]['message'] = res.get('message', "Mismatch")
        return jsonify(success=False, message=res.get('message', "Mismatch")), 401

@auth_bp.route('/voter-login', methods=['POST'])
def voter_login():
    data = request.get_json()
    epic_id = data.get('epic_id')
    password = data.get('password')

    user = get_user_from_json('voter', epic_id)
    
    if user and bcrypt.check_password_hash(user['password_hash'], password):
        additional_claims = {
            'name': user['name'], 
            'id': user['id'],
            'department': 'Voter' 
        }
        access_token = create_access_token(identity=user['id'], additional_claims=additional_claims)
        response = jsonify(success=True, message='Logged in.')
        set_access_cookies(response, access_token)
        return response, 200
    
    return jsonify(success=False, message='Invalid Credentials'), 401

@auth_bp.route('/demo-login', methods=['POST'])
def demo_login():
    data = request.get_json()
    user_type = data.get('user_type')
    user_id = data.get('user_id')

    user = get_user_from_json(user_type, user_id)
    
    if not user:
        return jsonify(success=False, message="Simulate Failed: User ID not found in JSON data."), 404

    additional_claims = {
        'id': user['id'],
        'name': user['name'],
        'department': user['department']
    }
    access_token = create_access_token(identity=user['id'], additional_claims=additional_claims)
    
    response = jsonify(success=True, message="Simulated Login Success", department=user['department'])
    set_access_cookies(response, access_token)
    return response, 200

@auth_bp.route('/register-face', methods=['POST'])
def register_face():
    return jsonify({"status": "success", "message": "Face Simulated Registration Complete"})

@auth_bp.route('/verify-face', methods=['POST'])
def verify_face():
    return jsonify({
        "status": "success", 
        "match": True, 
        "user_id": request.form.get('user_id', 'Unknown'),
        "confidence": 98.5
    })

@auth_bp.route('/logout', methods=['GET'])
def logout():
    response = make_response(render_template('logout.html'))
    unset_jwt_cookies(response)
    return response