-- Migration: Create DRIVERS table
-- Description: Stores driver profiles linked to users and trucks
-- Created: 2026-04-25

CREATE TABLE IF NOT EXISTS drivers (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    truck_id INTEGER REFERENCES trucks(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    photo VARCHAR(500),
    experience VARCHAR(100) DEFAULT '1 year',
    license_number VARCHAR(100) NOT NULL,
    license_expiry DATE,
    current_city VARCHAR(255),
    current_lat DECIMAL(10, 8),
    current_lng DECIMAL(11, 8),
    availability_status VARCHAR(20) NOT NULL CHECK (availability_status IN ('available', 'busy', 'offline')) DEFAULT 'offline',
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    rating NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
    review_count INTEGER NOT NULL DEFAULT 0,
    total_trips INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_drivers_availability ON drivers(availability_status);
CREATE INDEX idx_drivers_current_city ON drivers(current_city);
CREATE INDEX idx_drivers_truck_id ON drivers(truck_id);
CREATE INDEX idx_drivers_user_id ON drivers(user_id);

CREATE OR REPLACE FUNCTION update_drivers_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_drivers_updated_at
    BEFORE UPDATE ON drivers
    FOR EACH ROW
    EXECUTE FUNCTION update_drivers_updated_at_column();
