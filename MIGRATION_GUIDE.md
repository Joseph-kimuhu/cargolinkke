# CargoLinkKE Database Migration Guide

## Overview

This guide provides SQL migration files for setting up the CargoLinkKE database schema using PostgreSQL. The migrations create tables for users, trucks, payments, and tracking events with proper constraints, indexes, and audit triggers.

## Files Included

### 1. `001_create_users_table.sql`
Creates the `users` table with role-based access control.

**Roles:**
- `customer` - Cargo owners/requesters
- `driver` - Truck drivers
- `admin` - Platform administrators

**Key Fields:**
- `uuid` - Unique identifier for API references
- `email` - Unique login identifier
- `password_hash` - Bcrypt-hashed password (255 chars for bcrypt)
- `role` - ENUM constraint for role validation
- `phone` - Contact number
- `is_email_verified` - Email verification status
- `is_phone_verified` - Phone verification status
- `last_login_at` - Last login timestamp

### 2. `002_create_trucks_table.sql`
Creates the `trucks` table with real-time GPS tracking.

**Key Fields:**
- `current_lat` - Decimal(10,8) precision (~1.1mm accuracy)
- `current_lng` - Decimal(11,8) precision (~1.1mm accuracy)
- `current_city` - Current location city
- `current_county` - Current location county
- `truck_type` - ENUM: semi-trailer, flatbed, tanker, box, pickup
- `capacity` - Load capacity in tonnes
- `available` - Availability status
- `rating` - Average rating (0-5)

**Indexes:**
- `idx_trucks_current_location` - For geographic queries
- `idx_trucks_type_available` - For filtering by type and availability

### 3. `003_create_payments_table.sql`
Creates the `payments` table with escrow functionality and platform commission.

**Key Fields:**
- `escrow_status` - ENUM: held, released, refunded, disputed
- `payment_status` - ENUM: pending, completed, failed, refunded, cancelled
- `amount` - Gross payment amount
- `platform_commission` - Auto-calculated 10% commission
- `net_amount` - Gross amount minus commission
- `payment_method` - ENUM: mpesa_stk_push, mpesa_b2c, bank_transfer, cash
- `mpesa_transaction_id` - M-Pesa transaction identifier
- `mpesa_receipt_number` - M-Pesa receipt number

**Auto-calculated Fields:**
- `platform_commission` = amount × 0.10 (10%)
- `net_amount` = amount - platform_commission

**Indexes:**
- `idx_payments_escrow_status` - For pending/released queries
- `idx_payments_payment_status` - For transaction tracking
- `idx_payments_mpesa_transaction_id` - For M-Pesa reconciliation

### 4. `004_create_tracking_events_table.sql`
Creates an append-only table for cargo and truck tracking events.

**Key Features:**
- **Immutable**: Updates and deletes are prevented by trigger
- **Event Types:**
  - pickup_scheduled, pickup_completed
  - in_transit, delivery_scheduled, delivery_completed
  - delayed, location_update
  - escrow_held, escrow_released, payment_completed
  - cargo_damaged, cargo_lost, cargo_returned

**Key Fields:**
- `truck_id` - Reference to truck
- `cargo_id` - Optional cargo identifier
- `event_type` - Type of event
- `location_lat`, `location_lng` - GPS coordinates
- `location_city`, `location_county` - Location details
- `metadata` - JSONB for additional data
- `is_immutable` - Always TRUE

**Materialized View:**
- `latest_tracking_events` - Latest event per cargo

## Installation Steps

### 1. Prerequisites

Install PostgreSQL 12+ and required extensions:

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install postgresql-12 postgresql-12-postgis-3

# Enable PostGIS
sudo -u postgres psql -c "CREATE EXTENSION postgis;"

# Enable pgcrypto for UUID generation
sudo -u postgres psql -c "CREATE EXTENSION pgcrypto;"
```

### 2. Create Database

```bash
# Create database
sudo -u postgres psql -c "CREATE DATABASE cargolink_ke;"

# Create user
sudo -u postgres psql -c "CREATE USER cargolink_user WITH PASSWORD 'your_secure_password';"

# Grant permissions
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE cargolink_ke TO cargolink_user;"
```

### 3. Run Migrations

```bash
# Navigate to migrations directory
cd /home/joseph/Development/code/work/cargo-link-ke/backend/migrations

# Run all migrations
psql -U cargolink_user -d cargolink_ke -h localhost -f run_all_migrations.sql

# Or run individual migrations
psql -U cargolink_user -d cargolink_ke -h localhost -f 001_create_users_table.sql
psql -U cargolink_user -d cargolink_ke -h localhost -f 002_create_trucks_table.sql
psql -U cargolink_user -d cargolink_ke -h localhost -f 003_create_payments_table.sql
psql -U cargolink_user -d cargolink_ke -h localhost -f 004_create_tracking_events_table.sql
```

### 4. Verify Installation

```sql
-- Check tables
\dt users, trucks, payments, tracking_events

-- Check indexes
\di *users*
\di *trucks*
\di *payments*
\di *tracking_events*

-- Check row counts
SELECT 'users' as table_name, count(*) as row_count FROM users
UNION ALL
SELECT 'trucks', count(*) FROM trucks
UNION ALL
SELECT 'payments', count(*) FROM payments
UNION ALL
SELECT 'tracking_events', count(*) FROM tracking_events;

-- Verify triggers
SELECT tgname, tgrelid::regclass
FROM pg_trigger
WHERE tgrelid::regclass::text IN ('users', 'trucks', 'payments', 'tracking_events');
```

## Rollback Instructions

To rollback all migrations:

```sql
-- Drop tables in reverse order (respecting foreign keys)
DROP TABLE IF EXISTS tracking_events CASCADE;
DROP TABLE IF EXISTS payments CASCADE;
DROP TABLE IF EXISTS truck_routes CASCADE;
DROP TABLE IF EXISTS trucks CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Drop materialized view
DROP MATERIALIZED VIEW IF EXISTS latest_tracking_events;

-- Drop functions
DROP FUNCTION IF EXISTS update_users_updated_at_column();
DROP FUNCTION IF EXISTS update_trucks_updated_at_column();
DROP FUNCTION IF EXISTS update_payments_updated_at_column();
DROP FUNCTION IF EXISTS prevent_tracking_event_update_delete();
DROP FUNCTION IF EXISTS calculate_platform_commission();
DROP FUNCTION IF EXISTS refresh_latest_tracking_events();
```

## Sample Data

```sql
-- Insert sample user
INSERT INTO users (email, password_hash, role, name, phone, company)
VALUES (
  'driver@example.com',
  '$2a$10$YourHashedPasswordHere',
  'driver',
  'John Driver',
  '+254712345678',
  'Driver Solutions Ltd'
);

-- Insert sample truck
INSERT INTO trucks (driver_id, truck_number, truck_type, capacity, current_lat, current_lng)
VALUES (
  1,
  'KAC 123X',
  'semi-trailer',
  30.5,
  -1.286389,
  36.817223
);

-- Insert payment with escrow
INSERT INTO payments (payer_id, payee_id, truck_id, amount, escrow_status, payment_method)
VALUES (
  1,
  2,
  1,
  10000.00,
  'held',
  'mpesa_stk_push'
);

-- Insert tracking event
INSERT INTO tracking_events (truck_id, event_type, location_lat, location_lng, location_city, description)
VALUES (
  1,
  'in_transit',
  -1.286389,
  36.817223,
  'Nairobi',
  'Truck departed from Nairobi heading to Mombasa'
);
```

## Performance Tuning

### 1. Refresh Materialized View

```sql
-- Refresh after bulk inserts
SELECT refresh_latest_tracking_events();

-- Schedule automatic refresh (every 5 minutes)
-- Add to crontab:
*/5 * * * * psql -U cargolink_user -d cargolink_ke -c "SELECT refresh_latest_tracking_events();"
```

### 2. Vacuum and Analyze

```sql
-- Regular maintenance
VACUUM ANALYZE users;
VACUUM ANALYZE trucks;
VACUUM ANALYZE payments;
VACUUM ANALYZE tracking_events;
```

### 3. Monitor Table Sizes

```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_total_relation_size(schemaname||'.'||tablename) AS bytes
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY bytes DESC;
```

## Security Best Practices

1. **Use Connection Strings**: Store database credentials in environment variables
2. **Enable SSL**: Require SSL connections in production
3. **Row-Level Security**: Enable RLS for multi-tenant isolation
4. **Encrypt Sensitive Data**: Use pgcrypto for sensitive fields
5. **Backup Regularly**: Configure automated backups
6. **Audit Logging**: Enable pgAudit for compliance

## Environment Variables

```bash
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=cargolink_ke
DB_USER=cargolink_user
DB_PASSWORD=your_secure_password
DB_SSL=true

# Connection string
DATABASE_URL=postgresql://cargolink_user:your_secure_password@localhost:5432/cargolink_ke?ssl=true
```

## Troubleshooting

### Issue: "permission denied for schema public"
```sql
GRANT ALL ON SCHEMA public TO cargolink_user;
```

### Issue: "extension \"pgcrypto\" does not exist"
```sql
CREATE EXTENSION pgcrypto;
```

### Issue: "relation \"tracking_events\" is not append-only"
```sql
-- Trigger prevents modifications
-- Drop and recreate trigger if needed
DROP TRIGGER IF EXISTS prevent_update_delete_trigger ON tracking_events;
```

### Issue: Slow spatial queries
```sql
-- Create PostGIS extension and spatial index
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE INDEX idx_trucks_location_gist ON trucks USING GIST (ST_MakePoint(current_lng, current_lat));
```

## Support

For issues or questions, refer to the CargoLinkKE documentation or contact support.

---
*Last Updated: 2026-04-25*
