import sqlite3
import hashlib
import uuid
import os

DB_PATH = os.path.join(os.path.dirname(__file__), "cargolink.db")

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_admin():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    
    admin_id = uuid.uuid4().hex[:12]
    admin_email = "admin@cargolink.ke"
    admin_password = hash_password("Admin@CargoLink2024")
    admin_name = "System Administrator"
    admin_phone = "+254 700 000 000"
    admin_role = "admin"
    
    try:
        conn.execute(
            "INSERT INTO users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)",
            (admin_id, admin_email, admin_password, admin_name, admin_phone, admin_role)
        )
        conn.commit()
        print("✅ Admin user created successfully!")
        print(f"Email: {admin_email}")
        print(f"Password: Admin@CargoLink2024")
        print("\n⚠️  Please change this password after first login!")
    except sqlite3.IntegrityError:
        print("Admin user already exists:", admin_email)
    
    conn.close()

if __name__ == "__main__":
    create_admin()
