-- Migration: Create PAYMENTS table
-- Description: Stores payment/escrow transactions with status tracking
-- Created: 2026-04-25

CREATE TABLE IF NOT EXISTS payments (
    id SERIAL PRIMARY KEY,
    uuid UUID UNIQUE NOT NULL DEFAULT gen_random_uuid(),
    payer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    payee_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    truck_id INTEGER REFERENCES trucks(id) ON DELETE SET NULL,
    cargo_id INTEGER,
    amount NUMERIC(12,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'KES',
    escrow_status VARCHAR(50) NOT NULL CHECK (escrow_status IN ('held', 'released', 'refunded', 'disputed')) DEFAULT 'held',
    mpesa_transaction_id VARCHAR(100),
    mpesa_receipt_number VARCHAR(100),
    mpesa_phone_number VARCHAR(50),
    platform_commission NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    platform_commission_rate NUMERIC(5,4) NOT NULL DEFAULT 0.10, -- 10% default
    net_amount NUMERIC(12,2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL CHECK (payment_method IN ('mpesa_stk_push', 'mpesa_b2c', 'bank_transfer', 'cash')) DEFAULT 'mpesa_stk_push',
    payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded', 'cancelled')) DEFAULT 'pending',
    escrow_released_at TIMESTAMP WITH TIME ZONE,
    escrow_held_until TIMESTAMP WITH TIME ZONE,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_payments_payer_id ON payments(payer_id);
CREATE INDEX idx_payments_payee_id ON payments(payee_id);
CREATE INDEX idx_payments_escrow_status ON payments(escrow_status);
CREATE INDEX idx_payments_payment_status ON payments(payment_status);
CREATE INDEX idx_payments_created_at ON payments(created_at);
CREATE INDEX idx_payments_mpesa_transaction_id ON payments(mpesa_transaction_id);
CREATE INDEX idx_payments_cargo_id ON payments(cargo_id);
CREATE INDEX idx_payments_truck_id ON payments(truck_id);

-- Trigger for auto-updating updated_at timestamp
CREATE OR REPLACE FUNCTION update_payments_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_payments_updated_at 
    BEFORE UPDATE ON payments 
    FOR EACH ROW 
    EXECUTE FUNCTION update_payments_updated_at_column();

-- Trigger for calculating platform commission and net amount
CREATE OR REPLACE FUNCTION calculate_platform_commission()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.platform_commission_rate IS NULL THEN
        NEW.platform_commission_rate := 0.10;
    END IF;
    NEW.platform_commission := NEW.amount * NEW.platform_commission_rate;
    NEW.net_amount := NEW.amount - NEW.platform_commission;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER calculate_commission_trigger
    BEFORE INSERT OR UPDATE OF amount, platform_commission_rate ON payments
    FOR EACH ROW
    EXECUTE FUNCTION calculate_platform_commission();
