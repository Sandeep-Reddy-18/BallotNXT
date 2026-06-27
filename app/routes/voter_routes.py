from flask import Blueprint, jsonify, request
from ..models import Voters, db
from datetime import date
import base64
from sqlalchemy.exc import IntegrityError
from ..decorators import roles_required
from flask_jwt_extended import jwt_required

voters_bp = Blueprint('voters_bp', __name__)

@voters_bp.route('/<voter_id>', methods=['GET'])
def get_single_voter(voter_id):
    voter = Voters.query.filter_by(epic_id=voter_id).first()
    if not voter:
        return jsonify(success=False, message="Voter not found"), 404

    voter_data = {
        "id": voter.id,
        "epic_id": voter.epic_id,
        "name": voter.name,
        "date_of_birth": voter.date_of_birth.isoformat(),
        "gender": voter.gender,
        "mobile_number": voter.mobile_number,
        "address": voter.address,
        "has_voted": voter.has_voted
    }

    return jsonify(success=True, voter=voter_data), 200

i=1
ttt = {'test':0}
@voters_bp.route('verify_test', methods=['POST', 'GET'])
def verify_test():
    if request.method == 'POST':
        data  = request.get_json()
        print(data)
        ttt[str(i)] = data
        return jsonify(success=True), 201
    else:
        return ttt
    
ii=1
tttt = {'FR':0}
@voters_bp.route('fr', methods=['POST', 'GET'])
def fr():
    if request.method == 'POST':
        data  = request.get_json()
        print(data)
        tttt[str(ii)] = data
        return jsonify(success=True), 201
    else:
        return tttt

@voters_bp.route('/add_new', methods=['POST'])
@roles_required('Admin', 'BLO', 'Polling Officer') 
def add_voter_new():
    data = request.get_json()
    required_fields = ['epicId',
                       'name',
                       'dateOfBirth',
                       'gender',
                       'mobileNumber',
                       'address',
                       'biometric',
                       'face'
    ]

    if not all(field in data for field in required_fields):
        return jsonify(success=False, message='Missing required fields'), 400
    
    if Voters.query.filter_by(epic_id=data['epicId']).first():
        return jsonify(success=False, message='Epic ID already exists'), 409
    
    if Voters.query.filter_by(epic_id=data['mobileNumber']).first():
        return jsonify(success=False, message='Mobile Number already exists'), 409
    
    try:
        new_voter = Voters(epic_id=data['epicId'],
            name=data['name'],
            date_of_birth=date.fromisoformat(data['dateOfBirth']),
            gender=data['gender'],
            mobile_number=data['mobileNumber'],
            address=data['address'],
            
            
            biometric_thumb=b'sample_thumb_data_1',
            face_encoding=b'sample_thumb_data_1',
            has_voted=False)
        db.session.add(new_voter)
        db.session.commit()
        return jsonify(success=True, message=f"Added voter with EPIC ID {new_voter.epic_id} successfully"), 201
    
    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=str(e))

@voters_bp.route('/verify', methods=['POST'])
@roles_required('Admin', 'Polling Officer')
def verify_voter():
    data = request.get_json()
    print(data)
    
    if not data or not data.get('epicId'):
        return jsonify(success=False, message="Epic ID is required."), 400

    voter = Voters.query.filter_by(epic_id=data['epicId']).first()

    if not voter:
        return jsonify(success=False, message="Voter with this EPIC ID not found."), 404

    if voter.is_verified:
        return jsonify(success=False, message=f"This voter ({voter.name}) has been verified."), 409

    if voter.has_voted:
        return jsonify(success=False, message=f"This voter ({voter.name}) has already cast their vote."), 409

    try:
        voter.is_verified = True
        db.session.commit()
        return jsonify(success=True, message=f"Verification successful for {voter.name}. Voter may proceed."), 200
    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=f"An error occurred: {str(e)}"), 500

@voters_bp.route('/', methods=['GET'])
def get_voters():
    try:
        all_voters = Voters.query.all()
        voters_list = [
            {"id": voter.id, "name": voter.name, "epic_id": voter.epic_id} 
            for voter in all_voters
        ]
        return jsonify(success=True, voters=voters_list), 200
    except Exception as e:
        return jsonify(success=False, message=str(e)), 500

@voters_bp.route('/add', methods=['POST'])
@roles_required('Admin', 'BLO')
def add_voter():
    data = request.get_json()
    required_fields = ['epic_id', 'name', 'date_of_birth', 'gender', 'mobile_number', 'address', 'biometric_thumb', 'face_encoding']
    if not all(field in data for field in required_fields):
        return jsonify(success=False, message="Missing required fields"), 400

    if Voters.query.filter_by(epic_id=data['epic_id']).first():
        return jsonify(success=False, message=f"Voter with EPIC ID {data['epic_id']} already exists."), 409

    if Voters.query.filter_by(mobile_number=data['mobile_number']).first():
        return jsonify(success=False, message=f"Voter with mobile number {data['mobile_number']} already exists."), 409

    try:
        new_voter = Voters(
            epic_id=data['epic_id'],
            name=data['name'],
            date_of_birth=date.fromisoformat(data['date_of_birth']),
            gender=data['gender'],
            mobile_number=data['mobile_number'],
            address=data['address'],
            biometric_thumb=base64.b64decode(data['biometric_thumb']),
            face_encoding=base64.b64decode(data['face_encoding']),
            has_voted=False
        )
        db.session.add(new_voter)
        db.session.commit()
        return jsonify(success=True, message="Voter created successfully.", voter_id=new_voter.id), 201

    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=f"An error occurred: {str(e)}"), 500

@voters_bp.route('/vee', methods=['POST'])
def vee():
    data = request.get_json()
    if not data or not data.get('user_id'):
        return jsonify(success=False, message="EPIC ID is required"), 400
    
    voter = Voters.query.filter_by(epic_id=data.get('user_id')).first()
    if not voter:
        return jsonify(success=False, message='Epic Id is required')
    voter.is_verified = True
    db.session.commit()

    return jsonify(success=True)

@voters_bp.route('/biometric_verify', methods=['POST'])
def biometric_verify_voter():
    data = request.get_json()
    if not data or not data.get('epic_id') or not data.get('live_biometric_thumb'):
        return jsonify(success=False, message="EPIC ID and live biometric template are required"), 400

    voter = Voters.query.filter_by(epic_id=data['epic_id']).first()

    if not voter:
        return jsonify(success=False, message="Voter with this EPIC ID not found."), 404

    if voter.has_voted:
        return jsonify(success=False, message=f"This voter ({voter.name}) has already cast their vote."), 409

    try:
        live_template = base64.b64decode(data['live_biometric_thumb'])
        stored_template = voter.biometric_thumb
        
        if live_template != stored_template:
            return jsonify(success=False, message="[SIMULATED] Biometric data does not match."), 401 
    except Exception:
        return jsonify(success=False, message="Invalid biometric data format (must be Base64)."), 400

    try:
        voter.has_voted = True
        db.session.commit()
        return jsonify(success=True, message=f"[SIMULATED] Biometric match successful for {voter.name}. Voter may proceed."), 200
    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=f"An error occurred: {str(e)}"), 500
  
@voters_bp.route('/<int:voter_id>', methods=['PUT'])
def update_voter(voter_id):
    voter = Voters.query.get(voter_id)
    if not voter:
        return jsonify(success=False, message="Voter not found"), 404

    data = request.get_json()
    if not data:
        return jsonify(success=False, message="No input data provided"), 400

    voter.name = data.get('name', voter.name)
    voter.mobile_number = data.get('mobile_number', voter.mobile_number)
    voter.address = data.get('address', voter.address)

    try:
        db.session.commit()
        return jsonify(success=True, message="Voter updated successfully"), 200
    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=f"An error occurred: {str(e)}"), 500
    
@voters_bp.route('/<int:voter_id>', methods=['DELETE'])
def delete_voter(voter_id):
    voter = Voters.query.get(voter_id)
    if not voter:
        return jsonify(success=False, message="Voter not found"), 404

    try:
        db.session.delete(voter)
        db.session.commit()
        return jsonify(success=True, message="Voter deleted successfully"), 200
    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=f"An error occurred: {str(e)}"), 500
    
@voters_bp.route('/register-biometrics', methods=['POST'])
def register_biometrics():
    data = request.get_json()
    user_id = data.get('epic_id')
    face_images = data.get('images') 
    
    if not user_id or not face_images:
        return jsonify(success=False, message="EPIC ID and Face Images required"), 400

    voter = Voters.query.filter_by(epic_id=user_id).first()
    if not voter:
        return jsonify(success=False, message="Voter not found. Please create demographic record first."), 404

    if voter.face or voter.biometric_thumb:
        return jsonify(success=False, message="Biometrics already exist for this voter. Cannot overwrite."), 409

    try:
        voter.face = "REGISTERED_FACE_PROFILE_STRING" 
        voter.is_registered = True
        db.session.commit()
        return jsonify(success=True, message="Biometrics registered successfully!")

    except Exception as e:
        db.session.rollback()
        return jsonify(success=False, message=str(e)), 500