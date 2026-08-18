from database import SessionLocal
from models import User
from auth import hash_password


db = SessionLocal()

manager = User(
    name="Test Manager",
    email="manager@test.com",
    password_hash=hash_password("manager123"),
    role="MANAGER"
)

db.add(manager)
db.commit()
db.refresh(manager)

employee = User(
    name="Test Employee",
    email="employee@test.com",
    password_hash=hash_password("employee123"),
    role="EMPLOYEE",
    manager_id=manager.id
)

db.add(employee)
db.commit()

print("Test users created successfully!")
print("Manager ID:", manager.id)
print("Employee ID:", employee.id)

db.close()