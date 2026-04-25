-- Migration: Create TRUCKS table
-- Description: Stores truck information with real-time GPS coordinates
-- Created: 2026-04-25

CREATE TABLE IF NOT EXISTS trucks (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    truck_number VARCHAR(100) UNIQUE NOT NULL,
    truck_type VARCHAR(100) NOT NULL CHECK (truck_type IN ('semi-trailer', 'flatbed', 'tanker', 'box', 'pickup')),
    capacity NUMERIC(10,2) NOT NULL,
    capacity_unit VARCHAR(20) NOT NULL DEFAULT 'tonnes',
    current_lat DECIMAL(10, 8),
    current_lng DECIMAL(11, 8),
    current_city VARCHAR(255),
    current_county VARCHAR(255),
    available BOOLEAN NOT NULL DEFAULT TRUE,
    verified BOOLEAN NOT NULL DEFAULT FALSE,
    rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    review_count INTEGER NOT NULL DEFAULT 0,
    image_url VARCHAR(500),
    facilities TEXT[],
    total_trips INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Spatial index for geographic queries (using PostGIS if available, otherwise B-tree)
-- Requires PostGIS extension: CREATE EXTENSION IF NOT EXISTS postgis;
CREATE INDEX idx_trucks_current_location ON trucks(current_lat, current_lng);
CREATE INDEX idx_trucks_truck_number ON trucks(truck_number);
CREATE INDEX idx_trucks_driver_id ON trucks(driver_id);
CREATE INDEX idx_trucks_type_available ON trucks(truck_type, available);
CREATE INDEX idx_trucks_created_at ON trucks(created_at);

-- GIST index for PostGIS (uncomment if using PostGIS)
-- CREATE INDEX idx_trucks_location_gist ON trucks USING GIST (ST_MakePoint(current_lng, current_lat));

-- Trigger for auto-updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_trucks_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_trucks_updated_at 
    BEFORE UPDATE ON trucks 
    FOR EACH ROW 
    EXECUTE FUNCTION update_trucks_updated_at_column();

-- Table for truck routes/frequent routes
CREATE TABLE IF NOT EXISTS truck_routes (
    id SERIAL PRIMARY KEY,
    truck_id INTEGER NOT NULL REFERENCES trucks(id) ON DELETE CASCADE,
    from_location VARCHAR(255) NOT NULL,
    to_location VARCHAR(255) NOT NULL,
    price NUMERIC(10,2),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(truck_id, from_location, to_location)
);

CREATE INDEX idx_truck_routes_truck_id ON truck_routes(truck_id);
CREATE INDEX idx_truck_routes_from_to ON truck_routes(from_location, to_location);
