from app import create_app, db
from app.models import Voters, Departments, Employees
from datetime import date
from app import bcrypt
import random

app = create_app()

def seed_database():
    with app.app_context():
        print("Cleaning Database...")
        db.drop_all()
        db.create_all()

        print("Creating Departments...")
        d_admin = Departments(name='Admin')
        d_blo = Departments(name='BLO')
        d_po = Departments(name='PO')
        db.session.add_all([d_admin, d_blo, d_po])
        db.session.commit()

        # Shared Password for everyone: 'password'
        common_pass = bcrypt.generate_password_hash('password').decode('utf-8')

        print("Creating Specific Demo Users (Sandeep & Hari)...")

        # --- 1. SANDEEP (Admin) ---
        # Using the specific long biometric strings you provided
        sandeep = Voters(
            epic_id='EPIC000001', 
            name='Sandeep Reddy Manda', 
            email='sandeepreddy@abcd.com', 
            date_of_birth=date(2006, 3, 18), 
            gender='Male', 
            mobile_number='+919876543210', 
            address='1-23, Admin HQ, Kakinada',
            is_registered=True, 
            is_verified=True, 
            has_voted=False,
            password_hash=common_pass,
            biometric_thumb='asdddddddddddddddddddddddddddddddddddddddddddddddddd',
            face='{"LEFT_EYE": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYE": {"x": 0.11112222, "y": 0.11112222}, "LEFT_OF_LEFT_EYEBROW": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_OF_LEFT_EYEBROW": {"x": 0.11112222, "y": 0.11112222}, "LEFT_OF_RIGHT_EYEBROW": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_OF_RIGHT_EYEBROW": {"x": 0.11112222, "y": 0.11112222}, "MIDPOINT_BETWEEN_EYES": {"x": 0.11112222, "y": 0.11112222}, "NOSE_TIP": {"x": 0.11112222, "y": 0.11112222}, "UPPER_LIP": {"x": 0.11112222, "y": 0.11112222}, "LOWER_LIP": {"x": 0.11112222, "y": 0.11112222}, "MOUTH_LEFT": {"x": 0.11112222, "y": 0.11112222}, "MOUTH_RIGHT": {"x": 0.11112222, "y": 0.11112222}, "MOUTH_CENTER": {"x": 0.11112222, "y": 0.11112222}, "NOSE_BOTTOM_RIGHT": {"x": 0.11112222, "y": 0.11112222}, "NOSE_BOTTOM_LEFT": {"x": 0.11112222, "y": 0.11112222}, "NOSE_BOTTOM_CENTER": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EYE_TOP_BOUNDARY": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EYE_RIGHT_CORNER": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EYE_BOTTOM_BOUNDARY": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EYE_LEFT_CORNER": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYE_TOP_BOUNDARY": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYE_RIGHT_CORNER": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYE_BOTTOM_BOUNDARY": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYE_LEFT_CORNER": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EYEBROW_UPPER_MIDPOINT": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EYEBROW_UPPER_MIDPOINT": {"x": 0.11112222, "y": 0.11112222}, "LEFT_EAR_TRAGION": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_EAR_TRAGION": {"x": 0.11112222, "y": 0.11112222}, "FOREHEAD_GLABELLA": {"x": 0.11112222, "y": 0.11112222}, "CHIN_GNATHION": {"x": 0.11112222, "y": 0.11112222}, "CHIN_LEFT_GONION": {"x": 0.11112222, "y": 0.11112222}, "CHIN_RIGHT_GONION": {"x": 0.11112222, "y": 0.11112222}, "LEFT_CHEEK_CENTER": {"x": 0.11112222, "y": 0.11112222}, "RIGHT_CHEEK_CENTER": {"x": 0.11112222, "y": 0.11112222}}'
        )
        
        # --- 2. HARI (Officer - Polling Officer) ---
        hari = Voters(
            epic_id='EPIC000002', 
            name='Hari', 
            email='hari@officer.com', 
            date_of_birth=date(1990, 11, 15), 
            gender='Male', 
            mobile_number='+919123456789', 
            address='4-56, Officer Lane, Kakinada',
            is_registered=True, 
            is_verified=True, 
            has_voted=False,
            password_hash=common_pass,
            biometric_thumb='asdasdasd'
        )

        db.session.add(sandeep)
        db.session.add(hari)
        db.session.commit()

        # --- 3. GENERATE RANDOM VOTERS ---
        print("Creating Random Filler Voters...")
        
        first_names = ["Aarav", "Vihaan", "Aditya", "Sai", "Rohan", "Priya", "Diya", "Ananya", "Sneha", "Kavya", "Rahul", "Amit", "Suresh"]
        last_names = ["Sharma", "Verma", "Reddy", "Rao", "Naidu", "Patel", "Kumar", "Singh", "Gupta"]
        
        fillers = []
        for i in range(1, 21):
            fname = random.choice(first_names)
            lname = random.choice(last_names)
            gender = "Female" if fname in ["Priya", "Diya", "Ananya", "Sneha", "Kavya"] else "Male"
            
            # Mix of statuses to make dashboard look real
            is_reg = random.choice([True, True, False]) # Mostly registered
            is_ver = True if is_reg and random.random() > 0.5 else False
            has_vot = True if is_ver and random.random() > 0.7 else False

            v = Voters(
                epic_id=f"VOTER{100+i}", 
                name=f"{fname} {lname}",
                email=f"voter{i}@demo.com",
                date_of_birth=date(random.randint(1965, 2003), random.randint(1, 12), random.randint(1, 28)),
                gender=gender,
                mobile_number=f"+9190000{100+i:04d}",
                address=f"{random.randint(1,100)}, Street {random.randint(1,10)}, Kakinada",
                is_registered=is_reg,
                is_verified=is_ver,
                has_voted=has_vot,
                password_hash=common_pass
            )
            fillers.append(v)
        
        db.session.add_all(fillers)
        db.session.commit()

        # --- 4. ASSIGN ROLES ---
        print("Assigning Roles...")

        # Sandeep -> Admin
        e_admin = Employees(
            eci_id='ADMIN001',
            password_hash=common_pass,
            department_id=d_admin.id,
            voter_id=sandeep.id
        )

        # Hari -> Polling Officer (PO)
        e_po = Employees(
            eci_id='PO001',
            password_hash=common_pass,
            department_id=d_po.id,
            voter_id=hari.id
        )
        
        # We leave BLO empty so you can test adding one yourself in the demo!
        
        db.session.add(e_admin)
        db.session.add(e_po)
        db.session.commit()

        print("------------------------------------------------")
        print("SEEDING COMPLETE")
        print("------------------------------------------------")
        print("Admin:    Sandeep (ID: ABC1234567 / ECI: ADMIN001)")
        print("Officer:  Hari    (ID: DEF8901234 / ECI: PO001)")
        print("Voters:   20 Randomly generated users created.")
        print("Password: 'Password123' for everyone.")
        print("------------------------------------------------")

if __name__ == '__main__':
    seed_database()