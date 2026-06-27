from flask import Blueprint, render_template, url_for, redirect, jsonify
from ..decorators import roles_required
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from ..models import read_json_safely

main_bp = Blueprint('main_bp', __name__)

@main_bp.route('/', methods=['GET'])
def index():
    return render_template('index.html')

@main_bp.route('/login', methods=['GET'])
def login_page():
    return render_template('login.html')

@main_bp.route('/logout', methods=["GET"])
def logout_page():
    return redirect(url_for('auth_bp.logout'))

@main_bp.route('/admin/dashboard', methods=['GET'])
@roles_required('Admin')
def admin_ddd():
    return render_template('admin_dashboard.html')

@main_bp.route('/voter/dashboard', methods=['GET'])
@roles_required('Voter')
def voter_dash():
    current_user_id = get_jwt_identity()
    data = read_json_safely(None)
    voter_data = None
    if data and 'voters' in data:
        voter_data = next((v for v in data['voters'] if str(v['id']) == str(current_user_id)), None)
    return render_template('voterdashboard.html', voter=voter_data)

@main_bp.route('/po/add-biometrics', methods=['GET'])
@roles_required('PO')
def po_add_biometrics():
    return render_template('add_biometrics.html') 

@main_bp.route('/blo/verify', methods=['GET'])
@roles_required('BLO')
def blo_verify_voter():
    return render_template('verify_voter.html') 