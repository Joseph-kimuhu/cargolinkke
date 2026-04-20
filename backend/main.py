from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
import sqlite3
import os
import uuid
import hashlib

app = FastAPI(title="CargoLink KE API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(__file__), "cargolink.db")

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")
    
    conn.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            phone TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('cargo_owner', 'driver', 'admin')),
            is_verified INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    conn.execute("""
        CREATE TABLE IF NOT EXISTS trucks (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            plate_number TEXT UNIQUE NOT NULL,
            vehicle_type TEXT NOT NULL,
            capacity_kg REAL NOT NULL,
            capacity_volume TEXT,
            make TEXT,
            model TEXT,
            year INTEGER,
            is_available INTEGER DEFAULT 1,
            is_verified INTEGER DEFAULT 0,
            current_lat REAL,
            current_lng REAL,
            current_location TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    
    conn.execute("""
        CREATE TABLE IF NOT EXISTS cargo (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            pickup_location TEXT NOT NULL,
            pickup_lat REAL,
            pickup_lng REAL,
            destination TEXT NOT NULL,
            dest_lat REAL,
            dest_lng REAL,
            cargo_type TEXT NOT NULL,
            weight_kg REAL NOT NULL,
            description TEXT,
            price_ksh REAL NOT NULL,
            status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'matched', 'in_transit', 'delivered', 'cancelled')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id)
        )
    """)
    
    conn.execute("""
        CREATE TABLE IF NOT EXISTS bookings (
            id TEXT PRIMARY KEY,
            cargo_id TEXT NOT NULL,
            truck_id TEXT NOT NULL,
            driver_id TEXT NOT NULL,
            status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'in_transit', 'delivered', 'completed', 'cancelled')),
            payment_status TEXT DEFAULT 'pending' CHECK(payment_status IN ('pending', 'paid', 'released', 'refunded')),
            escrow_id TEXT,
            pickup_time TIMESTAMP,
            delivery_time TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (cargo_id) REFERENCES cargo(id),
            FOREIGN KEY (truck_id) REFERENCES trucks(id),
            FOREIGN KEY (driver_id) REFERENCES users(id)
        )
    """)
    
    conn.execute("""
        CREATE TABLE IF NOT EXISTS locations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            booking_id TEXT NOT NULL,
            truck_id TEXT NOT NULL,
            lat REAL NOT NULL,
            lng REAL NOT NULL,
            location_name TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (booking_id) REFERENCES bookings(id),
            FOREIGN KEY (truck_id) REFERENCES trucks(id)
        )
    """)
    
    conn.commit()
    conn.close()

init_db()

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def verify_password(password: str, hash: str) -> bool:
    return hash_password(password) == hash

def generate_id() -> str:
    return uuid.uuid4().hex[:12]

# Pydantic Models
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: str
    phone: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    phone: str
    role: str
    is_verified: bool
    created_at: str

class TruckCreate(BaseModel):
    plate_number: str
    vehicle_type: str
    capacity_kg: float
    capacity_volume: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    year: Optional[int] = None

class TruckUpdate(BaseModel):
    is_available: Optional[bool] = None
    current_lat: Optional[float] = None
    current_lng: Optional[float] = None
    current_location: Optional[str] = None

class TruckResponse(BaseModel):
    id: str
    user_id: str
    plate_number: str
    vehicle_type: str
    capacity_kg: float
    capacity_volume: Optional[str]
    make: Optional[str]
    model: Optional[str]
    year: Optional[int]
    is_available: bool
    is_verified: bool
    current_location: Optional[str]
    created_at: str

class CargoCreate(BaseModel):
    pickup_location: str
    pickup_lat: Optional[float] = None
    pickup_lng: Optional[float] = None
    destination: str
    dest_lat: Optional[float] = None
    dest_lng: Optional[float] = None
    cargo_type: str
    weight_kg: float
    description: Optional[str] = None
    price_ksh: float

class CargoResponse(BaseModel):
    id: str
    user_id: str
    pickup_location: str
    destination: str
    cargo_type: str
    weight_kg: float
    description: Optional[str]
    price_ksh: float
    status: str
    created_at: str

class BookingCreate(BaseModel):
    cargo_id: str
    truck_id: str

class BookingResponse(BaseModel):
    id: str
    cargo_id: str
    truck_id: str
    driver_id: str
    status: str
    payment_status: str
    pickup_time: Optional[str]
    delivery_time: Optional[str]
    created_at: str

class LocationUpdate(BaseModel):
    lat: float
    lng: float
    location_name: Optional[str] = None

# Auth Routes
@app.post("/api/auth/register", tags=["Auth"])
async def register(user: UserCreate):
    conn = get_db()
    user_id = generate_id()
    password_hash = hash_password(user.password)
    
    try:
        conn.execute(
            "INSERT INTO users (id, email, password_hash, full_name, phone, role) VALUES (?, ?, ?, ?, ?, ?)",
            (user_id, user.email.lower(), password_hash, user.full_name, user.phone, user.role)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="Email already registered")
    
    conn.close()
    return {"message": "Registration successful", "user_id": user_id}

@app.post("/api/auth/login", tags=["Auth"])
async def login(credentials: UserLogin):
    conn = get_db()
    cursor = conn.execute(
        "SELECT id, email, password_hash, full_name, phone, role, is_verified, created_at FROM users WHERE email = ?",
        (credentials.email.lower(),)
    )
    user = cursor.fetchone()
    conn.close()
    
    if not user or not verify_password(credentials.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    return {
        "token": user["id"],
        "user": {
            "id": user["id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "phone": user["phone"],
            "role": user["role"],
            "is_verified": bool(user["is_verified"]),
            "created_at": user["created_at"]
        }
    }

@app.get("/api/auth/me", tags=["Auth"])
async def get_current_user(user_id: str):
    conn = get_db()
    cursor = conn.execute(
        "SELECT id, email, full_name, phone, role, is_verified, created_at FROM users WHERE id = ?",
        (user_id,)
    )
    user = cursor.fetchone()
    conn.close()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return dict(user)

# Truck Routes
@app.post("/api/trucks", tags=["Trucks"])
async def create_truck(truck: TruckCreate, user_id: str):
    conn = get_db()
    truck_id = generate_id()
    
    try:
        conn.execute(
            """INSERT INTO trucks (id, user_id, plate_number, vehicle_type, capacity_kg, capacity_volume, make, model, year)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (truck_id, user_id, truck.plate_number, truck.vehicle_type, truck.capacity_kg, 
             truck.capacity_volume, truck.make, truck.model, truck.year)
        )
        conn.commit()
    except sqlite3.IntegrityError:
        conn.close()
        raise HTTPException(status_code=400, detail="Truck with this plate number already exists")
    
    conn.close()
    return {"message": "Truck registered successfully", "truck_id": truck_id}

@app.get("/api/trucks", tags=["Trucks"])
async def get_trucks(user_id: Optional[str] = None, available: Optional[bool] = None):
    conn = get_db()
    query = "SELECT * FROM trucks WHERE 1=1"
    params = []
    
    if user_id:
        query += " AND user_id = ?"
        params.append(user_id)
    if available is not None:
        query += " AND is_available = ?"
        params.append(1 if available else 0)
    
    cursor = conn.execute(query, params)
    trucks = cursor.fetchall()
    conn.close()
    return [dict(t) for t in trucks]

@app.get("/api/trucks/{truck_id}", tags=["Trucks"])
async def get_truck(truck_id: str):
    conn = get_db()
    cursor = conn.execute("SELECT * FROM trucks WHERE id = ?", (truck_id,))
    truck = cursor.fetchone()
    conn.close()
    
    if not truck:
        raise HTTPException(status_code=404, detail="Truck not found")
    
    return dict(truck)

@app.put("/api/trucks/{truck_id}", tags=["Trucks"])
async def update_truck(truck_id: str, updates: TruckUpdate):
    conn = get_db()
    set_clauses = []
    params = []
    
    if updates.is_available is not None:
        set_clauses.append("is_available = ?")
        params.append(1 if updates.is_available else 0)
    if updates.current_lat is not None:
        set_clauses.append("current_lat = ?")
        params.append(updates.current_lat)
    if updates.current_lng is not None:
        set_clauses.append("current_lng = ?")
        params.append(updates.current_lng)
    if updates.current_location is not None:
        set_clauses.append("current_location = ?")
        params.append(updates.current_location)
    
    if not set_clauses:
        raise HTTPException(status_code=400, detail="No updates provided")
    
    params.append(truck_id)
    conn.execute(f"UPDATE trucks SET {', '.join(set_clauses)} WHERE id = ?", params)
    conn.commit()
    conn.close()
    
    return {"message": "Truck updated successfully"}

@app.delete("/api/trucks/{truck_id}", tags=["Trucks"])
async def delete_truck(truck_id: str, user_id: str):
    conn = get_db()
    conn.execute("DELETE FROM trucks WHERE id = ? AND user_id = ?", (truck_id, user_id))
    conn.commit()
    conn.close()
    return {"message": "Truck deleted successfully"}

# Cargo Routes
@app.post("/api/cargo", tags=["Cargo"])
async def create_cargo(cargo: CargoCreate, user_id: str):
    conn = get_db()
    cargo_id = generate_id()
    
    conn.execute(
        """INSERT INTO cargo (id, user_id, pickup_location, pickup_lat, pickup_lng, destination, dest_lat, dest_lng, cargo_type, weight_kg, description, price_ksh)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (cargo_id, user_id, cargo.pickup_location, cargo.pickup_lat, cargo.pickup_lng,
         cargo.destination, cargo.dest_lat, cargo.dest_lng, cargo.cargo_type, 
         cargo.weight_kg, cargo.description, cargo.price_ksh)
    )
    conn.commit()
    conn.close()
    
    return {"message": "Cargo posted successfully", "cargo_id": cargo_id}

@app.get("/api/cargo", tags=["Cargo"])
async def get_cargo(user_id: Optional[str] = None, status: Optional[str] = None):
    conn = get_db()
    query = "SELECT * FROM cargo WHERE 1=1"
    params = []
    
    if user_id:
        query += " AND user_id = ?"
        params.append(user_id)
    if status:
        query += " AND status = ?"
        params.append(status)
    
    query += " ORDER BY created_at DESC"
    cursor = conn.execute(query, params)
    cargo = cursor.fetchall()
    conn.close()
    return [dict(c) for c in cargo]

@app.get("/api/cargo/available", tags=["Cargo"])
async def get_available_cargo():
    conn = get_db()
    cursor = conn.execute(
        "SELECT c.*, u.full_name as owner_name, u.phone as owner_phone FROM cargo c JOIN users u ON c.user_id = u.id WHERE c.status = 'pending' ORDER BY c.created_at DESC"
    )
    cargo = cursor.fetchall()
    conn.close()
    return [dict(c) for c in cargo]

@app.get("/api/cargo/{cargo_id}", tags=["Cargo"])
async def get_cargo_by_id(cargo_id: str):
    conn = get_db()
    cursor = conn.execute("SELECT * FROM cargo WHERE id = ?", (cargo_id,))
    cargo = cursor.fetchone()
    conn.close()
    
    if not cargo:
        raise HTTPException(status_code=404, detail="Cargo not found")
    
    return dict(cargo)

# Booking Routes
@app.post("/api/bookings", tags=["Bookings"])
async def create_booking(booking: BookingCreate, driver_id: str):
    conn = get_db()
    
    cursor = conn.execute("SELECT * FROM cargo WHERE id = ?", (booking.cargo_id,))
    cargo = cursor.fetchone()
    if not cargo:
        conn.close()
        raise HTTPException(status_code=404, detail="Cargo not found")
    
    cursor = conn.execute("SELECT * FROM trucks WHERE id = ?", (booking.truck_id,))
    truck = cursor.fetchone()
    if not truck or truck["user_id"] != driver_id:
        conn.close()
        raise HTTPException(status_code=404, detail="Truck not found or not yours")
    
    booking_id = generate_id()
    conn.execute(
        """INSERT INTO bookings (id, cargo_id, truck_id, driver_id, status) VALUES (?, ?, ?, ?, ?)""",
        (booking_id, booking.cargo_id, booking.truck_id, driver_id, "pending")
    )
    conn.execute("UPDATE cargo SET status = 'matched' WHERE id = ?", (booking.cargo_id,))
    conn.execute("UPDATE trucks SET is_available = 0 WHERE id = ?", (booking.truck_id,))
    conn.commit()
    conn.close()
    
    return {"message": "Booking created successfully", "booking_id": booking_id}

@app.get("/api/bookings", tags=["Bookings"])
async def get_bookings(user_id: Optional[str] = None, driver_id: Optional[str] = None):
    conn = get_db()
    query = """SELECT b.*, c.pickup_location, c.destination, c.cargo_type, c.weight_kg, c.price_ksh,
                      t.plate_number, t.vehicle_type, u.full_name as driver_name
               FROM bookings b 
               JOIN cargo c ON b.cargo_id = c.id
               JOIN trucks t ON b.truck_id = t.id
               JOIN users u ON b.driver_id = u.id
               WHERE 1=1"""
    params = []
    
    if user_id:
        query += " AND c.user_id = ?"
        params.append(user_id)
    if driver_id:
        query += " AND b.driver_id = ?"
        params.append(driver_id)
    
    query += " ORDER BY b.created_at DESC"
    cursor = conn.execute(query, params)
    bookings = cursor.fetchall()
    conn.close()
    return [dict(b) for b in bookings]

@app.get("/api/bookings/{booking_id}", tags=["Bookings"])
async def get_booking(booking_id: str):
    conn = get_db()
    cursor = conn.execute(
        """SELECT b.*, c.pickup_location, c.destination, c.cargo_type, c.weight_kg, c.price_ksh,
                      t.plate_number, t.vehicle_type, t.current_lat, t.current_lng,
                      u.full_name as driver_name, u.phone as driver_phone
               FROM bookings b 
               JOIN cargo c ON b.cargo_id = c.id
               JOIN trucks t ON b.truck_id = t.id
               JOIN users u ON b.driver_id = u.id
               WHERE b.id = ?""",
        (booking_id,)
    )
    booking = cursor.fetchone()
    conn.close()
    
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")
    
    return dict(booking)

@app.put("/api/bookings/{booking_id}/status", tags=["Bookings"])
async def update_booking_status(booking_id: str, status: str):
    conn = get_db()
    
    conn.execute("UPDATE bookings SET status = ? WHERE id = ?", (status, booking_id))
    
    if status == "in_transit":
        conn.execute("UPDATE bookings SET pickup_time = CURRENT_TIMESTAMP WHERE id = ?", (booking_id,))
    elif status == "delivered":
        conn.execute("UPDATE bookings SET delivery_time = CURRENT_TIMESTAMP WHERE id = ?", (booking_id,))
        cursor = conn.execute("SELECT truck_id FROM bookings WHERE id = ?", (booking_id,))
        truck = cursor.fetchone()
        if truck:
            conn.execute("UPDATE trucks SET is_available = 1 WHERE id = ?", (truck["truck_id"],))
    
    conn.commit()
    conn.close()
    return {"message": "Booking status updated"}

# Payment/Location Routes
@app.post("/api/bookings/{booking_id}/pay", tags=["Payments"])
async def initiate_payment(booking_id: str, user_id: str):
    conn = get_db()
    cursor = conn.execute("SELECT * FROM bookings WHERE id = ?", (booking_id,))
    booking = cursor.fetchone()
    
    if not booking:
        conn.close()
        raise HTTPException(status_code=404, detail="Booking not found")
    
    cursor = conn.execute("SELECT * FROM cargo WHERE id = ?", (booking["cargo_id"],))
    cargo = cursor.fetchone()
    
    escrow_id = f"ESCROW-{generate_id()}"
    conn.execute(
        "UPDATE bookings SET payment_status = 'paid', escrow_id = ? WHERE id = ?",
        (escrow_id, booking_id)
    )
    conn.commit()
    conn.close()
    
    return {
        "message": "Payment initiated",
        "escrow_id": escrow_id,
        "amount": cargo["price_ksh"],
        "payment_instructions": "Send KSh " + str(cargo["price_ksh"]) + " to M-Pesa shortcode 123456"
    }

@app.post("/api/bookings/{booking_id}/release-payment", tags=["Payments"])
async def release_payment(booking_id: str, user_id: str):
    conn = get_db()
    cursor = conn.execute("SELECT c.user_id FROM bookings b JOIN cargo c ON b.cargo_id = c.id WHERE b.id = ?", (booking_id,))
    row = cursor.fetchone()
    
    if not row or row["user_id"] != user_id:
        conn.close()
        raise HTTPException(status_code=403, detail="Not authorized")
    
    conn.execute("UPDATE bookings SET payment_status = 'released' WHERE id = ?", (booking_id,))
    conn.commit()
    conn.close()
    
    return {"message": "Payment released to driver"}

@app.post("/api/trucks/{truck_id}/location", tags=["Location"])
async def update_location(truck_id: str, location: LocationUpdate, user_id: str):
    conn = get_db()
    
    cursor = conn.execute("SELECT id FROM trucks WHERE id = ? AND user_id = ?", (truck_id, user_id))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Truck not found or not yours")
    
    conn.execute(
        "UPDATE trucks SET current_lat = ?, current_lng = ?, current_location = ? WHERE id = ?",
        (location.lat, location.lng, location.location_name, truck_id)
    )
    conn.commit()
    conn.close()
    
    return {"message": "Location updated"}

@app.get("/api/trucks/{truck_id}/location", tags=["Location"])
async def get_truck_location(truck_id: str):
    conn = get_db()
    cursor = conn.execute(
        "SELECT current_lat, current_lng, current_location FROM trucks WHERE id = ?",
        (truck_id,)
    )
    location = cursor.fetchone()
    conn.close()
    
    if not location or not location["current_lat"]:
        raise HTTPException(status_code=404, detail="Location not available")
    
    return dict(location)

# Admin Routes
@app.get("/api/admin/users", tags=["Admin"])
async def get_all_users(admin_id: str):
    conn = get_db()
    cursor = conn.execute("SELECT id, email, full_name, phone, role, is_verified, created_at FROM users ORDER BY created_at DESC")
    users = cursor.fetchall()
    conn.close()
    return [dict(u) for u in users]

@app.get("/api/admin/stats", tags=["Admin"])
async def get_stats(admin_id: str):
    conn = get_db()
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM users")
    total_users = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM users WHERE role = 'driver'")
    total_drivers = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM users WHERE role = 'cargo_owner'")
    total_owners = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM trucks")
    total_trucks = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM cargo")
    total_cargo = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT COUNT(*) as count FROM bookings WHERE status = 'completed'")
    completed_trips = cursor.fetchone()["count"]
    
    cursor = conn.execute("SELECT SUM(price_ksh) as total FROM cargo WHERE status IN ('matched', 'in_transit', 'delivered')")
    total_revenue = cursor.fetchone()["total"] or 0
    
    conn.close()
    
    return {
        "total_users": total_users,
        "total_drivers": total_drivers,
        "total_owners": total_owners,
        "total_trucks": total_trucks,
        "total_cargo": total_cargo,
        "completed_trips": completed_trips,
        "total_revenue": total_revenue
    }

@app.put("/api/admin/users/{user_id}/verify", tags=["Admin"])
async def verify_user(user_id: str, admin_id: str):
    conn = get_db()
    conn.execute("UPDATE users SET is_verified = 1 WHERE id = ?", (user_id,))
    conn.commit()
    conn.close()
    return {"message": "User verified"}

@app.put("/api/admin/trucks/{truck_id}/verify", tags=["Admin"])
async def verify_truck(truck_id: str, admin_id: str):
    conn = get_db()
    conn.execute("UPDATE trucks SET is_verified = 1 WHERE id = ?", (truck_id,))
    conn.commit()
    conn.close()
    return {"message": "Truck verified"}

# Health Check
@app.get("/api/health")
async def health_check():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5001)