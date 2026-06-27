from . import db
from datetime import datetime
import os
import json

class Voters(db.Model):
    __tablename__ = "voters"

    id = db.Column(db.Integer, primary_key=True)
    # Strict 10 chars, but we validate in routes to prevent SQL crashes
    epic_id = db.Column(db.String(10), unique=True, nullable=False)
    name = db.Column(db.String(255), nullable=False)
    email = db.Column(db.String(255), nullable=False, unique=True)
    date_of_birth = db.Column(db.Date, nullable=False)
    gender = db.Column(db.Enum("Male", "Female", "Others"), nullable=False)
    mobile_number = db.Column(db.String(15), unique=True, nullable=False)
    address = db.Column(db.Text, nullable=False)
    biometric_thumb = db.Column(db.Text, nullable=True)
    face = db.Column(db.Text, nullable=True)
    is_registered = db.Column(db.Boolean, default=False, nullable=False)
    is_verified = db.Column(db.Boolean, default=False, nullable=False)
    has_voted = db.Column(db.Boolean, default=False, nullable=True)
    password_hash = db.Column(db.String(255), nullable=True)
    last_login = db.Column(db.DateTime, nullable=True)

    employee = db.relationship('Employees', back_populates='voter', uselist=False)

    def __repr__(self):
        return f"<Voter id={self.id} name='{self.name}'>"


class Departments(db.Model):
    __tablename__ = "departments"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(255), unique=True, nullable=False)

    employees = db.relationship('Employees', back_populates='department')

    def __repr__(self):
        return f"<Department id={self.id} name='{self.name}'>"


class Employees(db.Model):
    __tablename__ = "employees"

    id = db.Column(db.Integer, primary_key=True)
    eci_id = db.Column(db.String(10), unique=True, nullable=False)
    
    password_hash = db.Column(db.String(255), nullable=False)
    
    department_id = db.Column(db.Integer, db.ForeignKey('departments.id'), nullable=False)
    voter_id = db.Column(db.Integer, db.ForeignKey('voters.id'), unique=True, nullable=False)

    department = db.relationship('Departments', back_populates='employees')
    voter = db.relationship('Voters', back_populates='employee')

    def __repr__(self):
        return f"<Employee id={self.id} eci_id='{self.eci_id}'>"
    
def read_json_safely(filepath):
    if not filepath:
        filepath = "data.json"

    if not os.path.exists(filepath):
        print(f"Error: File not found at '{filepath}'")
        return None

    try:
        with open(filepath, 'r', encoding='utf-8') as file:
            data = json.load(file)
        return data
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON from file '{filepath}': {e}")
        return None
    except IOError as e:
        print(f"Error reading file '{filepath}': {e}")
        return None
    
def write_json_safely(filepath, data):
    # Fix: Only set default if filepath is missing, otherwise use the argument
    if not filepath:
        filepath = "../data.json"
        
    try:
        # Use a context manager ('with' statement) to ensure the file is closed
        with open(filepath, 'w', encoding='utf-8') as file:
            # Use json.dump to write data to the file, indenting for readability
            json.dump(data, file, indent=4)
        print(f"Successfully wrote data to '{filepath}'")
    except IOError as e:
        print(f"Error writing to file '{filepath}': {e}")
    except TypeError as e:
        print(f"Error: Data is not JSON serializable: {e}")