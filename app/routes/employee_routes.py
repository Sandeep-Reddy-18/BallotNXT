from flask import Blueprint, jsonify
from ..models import Employees

employees_bp = Blueprint('employees_bp', __name__)

@employees_bp.route('/', methods=['GET'])
def get_employees():
    """Gets all employees from the database."""
    try:
        all_employees = Employees.query.all()
        employee_list = [
            {"id": emp.id, "eci_id": emp.eci_id, "name": emp.voter.name}
            for emp in all_employees
        ]
        return jsonify(success=True, employees=employee_list), 200
    except Exception as e:
        return jsonify(success=False, message=str(e)), 500