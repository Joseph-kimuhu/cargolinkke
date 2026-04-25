# Quick Start Guide - CargoLinkKE M-Pesa Integration

## 📦 What's Included

This implementation provides:

1. **SQL Migrations** (`backend/migrations/`)
   - USERS, TRUCKS, PAYMENTS, TRACKING_EVENTS tables
   - Full PostgreSQL schema with constraints and indexes

2. **M-Pesa Integration** (`backend/mpesa/`)
   - STK Push (Lipa Na M-Pesa Online)
   - B2C Disbursements
   - 10% Platform Commission logic
   - OAuth token management
   - Callback handlers

3. **Express Routes** (`backend/routes/mpesaRoutes.js`)
   - 8 REST endpoints for all M-Pesa operations

## ⚡ Quick Setup (5 Minutes)

### 1. Install Dependencies
```bash
cd backend
npm install axios querystring
```

### 2. Configure Environment
```bash
cp .env.example .env
nano .env  # Add your M-Pesa credentials
```

### 3. Create Database
```bash
# Create database
sudo -u postgres psql -c "CREATE DATABASE cargolink_ke;"

# Enable extensions
psql -U postgres -d cargolink_ke -c "CREATE EXTENSION postgis; CREATE EXTENSION pgcrypto;"

# Run migrations
cd backend/migrations
psql -U postgres -d cargolink_ke -f run_all_migrations.sql
```

### 4. Start Server
```bash
cd backend
npm run dev
```

## 🚀 Usage Examples

### Send STK Push Payment Request
```bash
curl -X POST http://localhost:5000/api/mpesa/stk/push \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "254712345678",
    "amount": 1000,
    "description": "Transport payment"
  }'
```

### Process Payment with 10% Commission
```bash
curl -X POST http://localhost:5000/api/mpesa/payments/process \
  -H "Content-Type: application/json" \
  -d '{
    "payerId": 1,
    "payeeId": 2,
    "amount": 10000,
    "customerPhone": "254712345678"
  }'
```

**Response:** Customer pays 10,000 KES → Platform keeps 1,000 KES (10%) → Driver gets 9,000 KES

### Release Escrow to Payee (B2C)
```bash
curl -X POST http://localhost:5000/api/mpesa/payments/{id}/release \
  -H "Content-Type: application/json" \
  -d '{"confirmRelease": true}'
```

## 📊 Database Schema

```sql
-- USERS
- id, uuid, email, password_hash, role (customer/driver/admin)
- name, phone, company, verification flags

-- TRUCKS  
- id, driver_id, truck_number, truck_type, capacity
- current_lat, current_lng (real-time GPS!)
- available, rating, verified

-- PAYMENTS
- id, payer_id, payee_id, amount, escrow_status (held/released)
- platform_commission (auto-calculated 10%)
- net_amount (auto-calculated)
- mpesa_transaction_id, mpesa_receipt_number

-- TRACKING_EVENTS (Append-Only)
- id, truck_id, cargo_id, event_type
- location_lat, location_lng
- (Immutable - no updates/deletes allowed)
```

## 🔐 Environment Variables

```bash
# Required
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
MPESA_STK_PASSPHRASE=your_passphrase

# Optional (defaults shown)
MPESA_ENVIRONMENT=sandbox
PLATFORM_COMMISSION_RATE=0.10
MPESA_STK_CALLBACK_URL=http://localhost:5000/api/mpesa/callbacks/stk-push
```

## 📞 M-Pesa Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| POST /api/mpesa/stk/push | Initiate payment via STK push |
| POST /api/mpesa/stk/query | Check STK push status |
| POST /api/mpesa/b2c/pay | Direct B2C payment |
| POST /api/mpesa/payments/process | Payment + escrow + commission |
| POST /api/mpesa/payments/:id/release | Release escrow to payee |
| POST /api/mpesa/callbacks/stk-push | STK push callback (M-Pesa → You) |
| POST /api/mpesa/callbacks/b2c | B2C callback (M-Pesa → You) |
| GET /api/mpesa/health | Health check |

## 💡 Key Features

### 1. Auto Commission Calculation
```javascript
Gross: 10,000 KES
Commission: 1,000 KES (10%)
Net: 9,000 KES (released to payee)
```

### 2. Escrow System
- Funds held for 7 days after payment
- Released only after delivery confirmation
- Protected from fraud

### 3. Real-Time GPS Tracking
```sql
-- Track truck location
SELECT current_lat, current_lng 
FROM trucks 
WHERE id = 1;
```

### 4. Immutable Audit Log
- All tracking events are append-only
- Cannot be modified or deleted
- Full history preserved

## 🐛 Testing (Sandbox)

```bash
# Use test credentials
MPESA_ENVIRONMENT=sandbox

# Test phone number
phoneNumber: "254708374149"

# Test any amount
amount: 1000
```

## 🔒 Security Checklist

- [ ] Store credentials in environment variables (not in code)
- [ ] Enable HTTPS for all callback URLs (production)
- [ ] Whitelist server IP in Safaricom portal
- [ ] Implement rate limiting on payment endpoints
- [ ] Enable SSL for database connections
- [ ] Regular database backups
- [ ] Monitor failed payment alerts

## 📄 Documentation

- **MIGRATION_GUIDE.md** - SQL migrations detailed guide
- **MPESA_INTEGRATION.md** - Full M-Pesa API documentation
- **IMPLEMENTATION_SUMMARY.md** - Complete implementation details

## 🆘 Troubleshooting

**STK Push Failed?**
- Check phone number format (must be 254XXXXXXXXX)
- Verify consumer key/secret
- Check MPESA_STK_PASSPHRASE

**Callback Not Received?**
- Ensure callback URL is HTTPS (production)
- Check IP whitelist
- Server must respond within 5 seconds

**Commission Wrong?**
- Verify PLATFORM_COMMISSION_RATE
- Check database trigger is active

## 🎯 Production Ready?

Before deploying:
1. ✅ Test all endpoints in sandbox
2. ✅ Enable HTTPS
3. ✅ Configure production M-Pesa credentials
4. ✅ Set up monitoring
5. ✅ Configure alerts
6. ✅ Enable rate limiting
7. ✅ Set up automated backups

## 📞 Support

- M-Pesa API Docs: https://developer.safaricom.co.ke
- Safaricom Support: [developer.safaricom.co.ke/support](https://developer.safaricom.co.ke/support)

---
**Ready to deploy!** 🚀
