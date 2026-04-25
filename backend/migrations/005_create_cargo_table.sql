-- Migration: Create CARGO table
-- Description: Stores cargo bookings with tracking events
-- Created: 2026-04-25

CREATE TABLE IF NOT EXISTS cargo (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    owner_name VARCHAR(255) NOT NULL,
    owner_phone VARCHAR(50) NOT NULL,
    owner_email VARCHAR(255),
    owner_company VARCHAR(255),
    pickup_city VARCHAR(255) NOT NULL,
    pickup_county VARCHAR(255),
    pickup_address TEXT,
    pickup_lat DECIMAL(10, 8),
    pickup_lng DECIMAL(11, 8),
    delivery_city VARCHAR(255) NOT NULL,
    delivery_county VARCHAR(255),
    delivery_address TEXT,
    delivery_lat DECIMAL(10, 8),
    delivery_lng DECIMAL(11, 8),
    description TEXT NOT NULL,
    cargo_type VARCHAR(50) NOT NULL CHECK (cargo_type IN ('general', 'perishable', 'hazardous', 'livestock', 'machinery')),
    weight NUMERIC(10, 2) NOT NULL,
    weight_unit VARCHAR(20) NOT NULL DEFAULT 'tonnes',
    scheduled_pickup TIMESTAMP WITH TIME ZONE,
    scheduled_delivery TIMESTAMP WITH TIME ZONE,
    truck_id INTEGER REFERENCES trucks(id) ON DELETE SET NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('pending', 'confirmed', 'in_transit', 'at_checkpoint', 'delivered', 'cancelled')) DEFAULT 'pending',
    price NUMERIC(12, 2) NOT NULL,
    payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('unpaid', 'escrow_held', 'released', 'refunded')) DEFAULT 'unpaid',
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('mpesa', 'bank', 'cash')) DEFAULT 'mpesa',
    mpesa_transaction_id VARCHAR(100),
    current_city VARCHAR(255),
    current_lat DECIMAL(10, 8),
    current_lng DECIMAL(11, 8),
    current_location_updated_at TIMESTAMP WITH TIME ZONE,
    delay_reason TEXT,
    rating NUMERIC(3, 2),
    review TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cargo_status ON cargo(status);
CREATE INDEX idx_cargo_owner_phone ON cargo(owner_phone);
CREATE INDEX idx_cargo_truck_id ON cargo(truck_id);
CREATE INDEX idx_cargo_pickup_city ON cargo(pickup_city);
CREATE INDEX idx_cargo_delivery_city ON cargo(delivery_city);
CREATE INDEX idx_cargo_created_at ON cargo(created_at);

CREATE TABLE IF NOT EXISTS cargo_tracking_events (
    id BIGSERIAL PRIMARY KEY,
    cargo_id INTEGER NOT NULL REFERENCES cargo(id) ON DELETE CASCADE,
    status VARCHAR(100) NOT NULL,
    location VARCHAR(255),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_cargo_tracking_cargo_id ON cargo_tracking_events(cargo_id);
CREATE INDEX idx_cargo_tracking_created_at ON cargo_tracking_events(created_at);

CREATE OR REPLACE FUNCTION update_cargo_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_cargo_updated_at
    BEFORE UPDATE ON cargo
    FOR EACH ROW
    EXECUTE FUNCTION update_cargo_updated_at_column();
