from flask import Blueprint, jsonify, request
from ..models import read_json_safely
from ..decorators import roles_required
from .. import bcrypt
from datetime import date, timedelta, datetime
import re
import math

admin_bp = Blueprint('admin_bp', __name__)

def get_data():
    data = read_json_safely(None) 
    if not data:
        return {"voters": [], "employees": [], "departments": []}
    return data

def calculate_age(dob_str):
    try:
        dob = datetime.strptime(dob_str, '%Y-%m-%d').date()
        today = date.today()
        return today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
    except:
        return 0

@admin_bp.route('/stats', methods=['GET'])
@roles_required('Admin')
def get_stats():
    data = get_data()
    voters = data.get('voters', [])
    employees = data.get('employees', [])
    departments = data.get('departments', [])

    try:
        total_voters = len(voters)
        registered = sum(1 for v in voters if v.get('is_registered'))
        voted = sum(1 for v in voters if v.get('has_voted'))
        verified = sum(1 for v in voters if v.get('is_verified'))

        senior = 0
        young = 0
        for v in voters:
            age = calculate_age(v.get('date_of_birth', '2000-01-01'))
            if age >= 60: senior += 1
            if 18 <= age <= 25: young += 1
  
        dept_map = {d['name']: d['id'] for d in departments}
        
        admin_count = sum(1 for e in employees if e['department_id'] == dept_map.get('Admin'))
        blo_count = sum(1 for e in employees if e['department_id'] == dept_map.get('BLO'))
        po_count = sum(1 for e in employees if e['department_id'] == dept_map.get('PO'))
  
        male = sum(1 for v in voters if v.get('gender') == 'Male')
        female = sum(1 for v in voters if v.get('gender') == 'Female')
        others = sum(1 for v in voters if v.get('gender') == 'Others')

        stats = {
            "registered": registered, "unregistered": total_voters - registered,
            "voted": voted, "not_voted": total_voters - voted,
            "verified": verified, "unverified": total_voters - verified,
            "senior_citizen": senior, "young_voter": young, "total_voter": total_voters,
            "polling_officer": po_count, "blo": blo_count, "admin": admin_count,
            "gender_distribution": { "male": male, "female": female, "other": others }
        }
        return jsonify(success=True, data=stats), 200
    except Exception as e:
        print(f"Stats Error: {e}")
        return jsonify(success=False, message=str(e)), 500


@admin_bp.route('/users', methods=['GET'])
@roles_required('Admin')
def get_users():
    data = get_data()
    voters = data.get('voters', [])
    employees = data.get('employees', [])
    departments = data.get('departments', [])

    user_type = request.args.get('type')
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    
    result_list = []

    if user_type == 'voter':
        for v in voters:
            result_list.append({
                "epic_id": v.get('epic_id'),
                "name": v.get('name'),
                "gender": v.get('gender'),
                "date_of_birth": v.get('date_of_birth'),
                "email": v.get('email'),
                "mobile_number": v.get('mobile_number'),
                "has_voted": v.get('has_voted', False),
                "is_registered": v.get('is_registered', False),
                "is_verified": v.get('is_verified', False)
            })

    elif user_type in ['polling-officer', 'blo']:
        target_dept = 'PO' if user_type == 'polling-officer' else 'BLO'
        dept_id = next((d['id'] for d in departments if d['name'] == target_dept), None)
        if dept_id:       
            filtered_emps = [e for e in employees if e['department_id'] == dept_id]
            for emp in filtered_emps:
                linked_voter = next((v for v in voters if v['id'] == emp['voter_id']), {}) 
                result_list.append({
                    "eci_id": emp.get('eci_id', 'Unknown'),
                    "epic_id": linked_voter.get('epic_id', 'N/A'),
                    "name": linked_voter.get('name', 'Unknown'),
                    "gender": linked_voter.get('gender', '-'),
                    "date_of_birth": linked_voter.get('date_of_birth', '-'),
                    "email": linked_voter.get('email', '-'),
                    "mobile_number": linked_voter.get('mobile_number', '-')
                })
    
    
    total_items = len(result_list)
    total_pages = math.ceil(total_items / per_page)
    start = (page - 1) * per_page
    end = start + per_page
    paginated_data = result_list[start:end]

    return jsonify(success=True, data=paginated_data, pagination={
        "page": page, "per_page": per_page,
        "total_pages": total_pages, "total_items": total_items
    }), 200


# =========================================================
#  WRITE OPERATIONS (DEMO MODE: SIMULATED SUCCESS)
# =========================================================

@admin_bp.route('/voters', methods=['POST'])
@roles_required('Admin')
def create_voter():
    return jsonify(success=True, message="[DEMO] Voter record simulated creation successfully."), 201

@admin_bp.route('/voters/<string:epic_id>', methods=['PUT'])
@roles_required('Admin')
def update_voter(epic_id):
    return jsonify(success=True, message="[DEMO] Voter record updated successfully."), 200

@admin_bp.route('/voters/<string:epic_id>', methods=['DELETE'])
@roles_required('Admin')
def delete_voter(epic_id):
    return jsonify(success=True, message="[DEMO] Voter record deleted successfully."), 200

@admin_bp.route('/employees', methods=['POST'])
@roles_required('Admin')
def create_employee():
    return jsonify(success=True, message="[DEMO] Employee role assigned successfully."), 201

@admin_bp.route('/employees/<string:eci_id>', methods=['PUT'])
@roles_required('Admin')
def update_employee(eci_id):
    return jsonify(success=True, message="[DEMO] Employee details updated."), 200

@admin_bp.route('/employees/<string:eci_id>', methods=['DELETE'])
@roles_required('Admin')
def delete_employee(eci_id):
    return jsonify(success=True, message="[DEMO] Employee role removed successfully."), 200