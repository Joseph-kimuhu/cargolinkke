-- Migration: Create TRACKING_EVENTS table (append-only log)
-- Description: Immutable append-only log for cargo/truck tracking events
-- Created: 2026-04-25

CREATE TABLE IF NOT EXISTS tracking_events (
    id BIGSERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    truck_id INTEGER REFERENCES trucks(id) ON DELETE CASCADE,
    cargo_id INTEGER,
    driver_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    event_type VARCHAR(100) NOT NULL CHECK (event_type IN (
        'pickup_scheduled',
        'pickup_completed',
        'in_transit',
        'delivery_scheduled',
        'delivery_completed',
        'delayed',
        'location_update',
        'escrow_held',
        'escrow_released',
        'payment_completed',
        'cargo_damaged',
        'cargo_lost',
        'cargo_returned'
    )),
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    location_city VARCHAR(255),
    location_county VARCHAR(255),
    description TEXT,
    metadata JSONB,
    is_immutable BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Note: This is an append-only table. Updates and deletes are prevented by trigger.

-- Indexes for efficient querying
CREATE INDEX idx_tracking_events_truck_id ON tracking_events(truck_id);
CREATE INDEX idx_tracking_events_cargo_id ON tracking_events(cargo_id);
CREATE INDEX idx_tracking_events_driver_id ON tracking_events(driver_id);
CREATE INDEX idx_tracking_events_event_type ON tracking_events(event_type);
CREATE INDEX idx_tracking_events_created_at ON tracking_events(created_at);
CREATE INDEX idx_tracking_events_location_city ON tracking_events(location_city);

-- Trigger to prevent updates (immutable table)
CREATE OR REPLACE FUNCTION prevent_tracking_event_update_delete()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'tracking_events is an append-only table. Updates and deletes are not permitted.';
END;
$$ language 'plpgsql';

CREATE TRIGGER prevent_update_delete_trigger
    BEFORE UPDATE OR DELETE ON tracking_events
    FOR EACH ROW
    EXECUTE FUNCTION prevent_tracking_event_update_delete();

-- Optional: Trigger for PostGIS geographic queries
-- CREATE INDEX idx_tracking_events_location_gist ON tracking_events USING GIST (ST_MakePoint(location_lng, location_lat));

-- Materialized view for latest tracking event per cargo
CREATE MATERIALIZED VIEW IF NOT EXISTS latest_tracking_events AS
SELECT DISTINCT ON (cargo_id)
    cargo_id,
    truck_id,
    driver_id,
    event_type,
    location_lat,
    location_lng,
    location_city,
    location_county,
    description,
    created_at
FROM tracking_events
ORDER BY cargo_id, created_at DESC;

CREATE INDEX idx_latest_tracking_cargo_id ON latest_tracking_events(cargo_id);

-- Function to refresh the materialized view
CREATE OR REPLACE FUNCTION refresh_latest_tracking_events()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY latest_tracking_events;
END;
$$ language 'plpgsql';
