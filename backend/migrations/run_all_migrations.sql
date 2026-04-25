-- Master Migration Script for CargoLinkKE Database
-- Purpose: Creates all tables for the CargoLinkKE platform
-- Database: PostgreSQL (12+)
-- Created: 2026-04-25

-- Enable PostGIS extension for geographic queries (recommended)
-- CREATE EXTENSION IF NOT EXISTS postgis;

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

\echo 'Running Migration 001: Create USERS table...'
\i 001_create_users_table.sql

\echo 'Running Migration 002: Create TRUCKS table...'
\i 002_create_trucks_table.sql

\echo 'Running Migration 003: Create PAYMENTS table...'
\i 003_create_payments_table.sql

\echo 'Running Migration 004: Create TRACKING_EVENTS table...'
\i 004_create_tracking_events_table.sql

\echo 'Running Migration 005: Create CARGO table...'
\i 005_create_cargo_table.sql

\echo 'Running Migration 006: Create DRIVERS table...'
\i 006_create_drivers_table.sql

\echo 'Running Migration 007: Create WAITLIST table...'
\i 007_create_waitlist_table.sql

\echo 'All migrations completed successfully!'

-- Verify tables were created
\echo ''
\echo 'Verifying created tables:'
\dt users, trucks, payments, tracking_events, cargo, cargo_tracking_events, drivers, waitlist
