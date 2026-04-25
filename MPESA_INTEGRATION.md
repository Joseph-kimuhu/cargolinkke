# M-Pesa Integration Guide - CargoLinkKE

## Overview

This guide documents the M-Pesa integration for the CargoLinkKE platform, including STK push, B2C disbursements, and escrow payment processing with 10% platform commission.

## Architecture

### Components

1. **mpasa_config.js** - Configuration and environment settings
2. **mpesa/mpesaClient.js** - OAuth token management and API client
3. **mpesa/stkPush.js** - STK push (Lipa Na M-Pesa Online) integration
4. **mpesa/b2c.js** - B2C disbursement with commission calculation
5. **mpesa/callbacks.js** - Callback/webhook handlers
6. **routes/mpesaRoutes.js** - Express routes for M-Pesa endpoints

### Payment Flow

```
1. Customer initiates payment request
   ↓
2. System creates payment record (escrow: held)
   ↓
3. STK push sent to customer's phone
   ↓
4. Customer enters PIN and approves
   ↓
5. M-Pesa processes and sends callback
   ↓
6. System updates payment (escrow: held, status: completed)
   ↓
7. Platform deducts 10% commission
   ↓
8. Net amount released to payee via B2C
   ↓
9. Payment finalized
```

## Configuration

### Environment Variables

Create a `.env` file in `/backend/`:

```bash
# M-Pesa Environment
MPESA_ENVIRONMENT=sandbox

# Consumer Credentials (from Safaricom Developer Portal)
MPESA_CONSUMER_KEY=your_consumer_key
MPESA_CONSUMER_SECRET=your_consumer_secret
MPESA_INITIATOR_NAME=testapi
MPESA_SECURITY_CREDENTIAL=your_encrypted_security_credential

# Passkeys
MPESA_STK_PASSPHRASE=your_stk_passphrase
MPESA_LIPA_NA_MPESA_PASSKEY=your_lipa_na_mpesa_passkey

# Callback URLs
MPESA_STK_CALLBACK_URL=https://yourdomain.com/api/mpesa/callbacks/stk-push
MPESA_B2C_CALLBACK_URL=https://yourdomain.com/api/mpesa/callbacks/b2c
MPESA_TRANSACTION_STATUS_CALLBACK_URL=https://yourdomain.com/api/mpesa/callbacks/transaction-status

# Platform Commission (10% default)
PLATFORM_COMMISSION_RATE=0.10
```

### Sandbox Test Credentials

```bash
# Consumer Key
gGw5R8F3QZ5qQ6L5W8K2Y0M4B7N1J9I

# Consumer Secret (sandbox)
H7gT6hY5uJ3iI2oP0lK9mN8bV7cX6zQ

# STK Passkey
bfb279f9aa9bdbcf158e97dd71a467cd2e0c893059b10f78e6b72ada1ed2c919

# Phone Number (sandbox)
254708374149 (sandbox test number)

# Amount
Any amount works in sandbox
```

## API Endpoints

### 1. Initiate STK Push

**Endpoint:** `POST /api/mpesa/stk/push`

**Request:**
```json
{
  "phoneNumber": "254712345678",
  "amount": 1000,
  "reference": "CARGOLINK_12345",
  "description": "Payment for cargo transport",
  "truckId": "60d5ec9e2d3b4a123456789a",
  "cargoId": "60d5ec9e2d3b4a123456789b"
}
```

**Response:**
```json
{
  "success": true,
  "message": "STK push initiated successfully",
  "data": {
    "checkoutRequestID": "ws_CO_1234567890",
    "merchantRequestID": "12345-67890-abcde",
    "responseCode": "0",
    "responseDescription": "Success"
  },
  "instructions": "Please enter your M-Pesa PIN..."
}
```

### 2. Query STK Push Status

**Endpoint:** `POST /api/mpesa/stk/query`

**Request:**
```json
{
  "checkoutRequestID": "ws_CO_1234567890"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "responseCode": "0",
    "resultCode": "0",
    "resultDesc": "The service request is processed successfully."
  }
}
```

### 3. Process Payment with Commission (Escrow)

**Endpoint:** `POST /api/mpesa/payments/process`

**Request:**
```json
{
  "payerId": 1,
  "payeeId": 2,
  "truckId": "60d5ec9e2d3b4a123456789a",
  "cargoId": "60d5ec9e2d3b4a123456789b",
  "amount": 10000,
  "customerPhone": "254712345678",
  "paymentMethod": "mpesa_stk_push",
  "description": "Transport payment for cargo #123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Payment initiated successfully",
  "data": {
    "payment": {
      "id": "abc123",
      "status": "pending",
      "escrowStatus": "held",
      "grossAmount": 10000,
      "netAmount": 9000,
      "platformCommission": 1000,
      "commissionRate": "10.00%",
      "paymentMethod": "mpesa_stk_push",
      "escrowHeldUntil": "2026-04-30T14:59:11.000Z"
    },
    "stkPushResult": { ... }
  },
  "instructions": {
    "nextStep": "Customer must approve payment...",
    "callback": "You will be notified once payment is confirmed",
    "escrowNote": "Funds will be held in escrow for 7 days..."
  }
}
```

### 4. Release Escrow (B2C Disbursement)

**Endpoint:** `POST /api/mpesa/payments/{id}/release`

**Request:**
```json
{
  "confirmRelease": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Escrow funds released successfully",
  "data": {
    "paymentId": "abc123",
    "escrowStatus": "released",
    "paymentStatus": "completed",
    "grossAmount": 10000,
    "netAmount": 9000,
    "platformCommission": 1000,
    "b2cTransaction": {
      "success": true,
      "originatorConversationID": "12345-ABCDE",
      "conversationID": "67890-FGHIJ"
    },
    "releasedAt": "2026-04-25T14:59:11.000Z"
  }
}
```

### 5. B2C Direct Payment

**Endpoint:** `POST /api/mpasa/b2c/pay`

**Request:**
```json
{
  "commandId": "BusinessPayment",
  "amount": 4500,
  "phoneNumber": "254712345678",
  "receiverName": "John Driver",
  "remarks": "Commission payment",
  "occasion": "Platform commission disbursement",
  "commissionRate": 0.10
}
```

**Response:**
```json
{
  "success": true,
  "message": "B2C payment initiated successfully",
  "data": {
    "success": true,
    "originatorConversationID": "12345-ABCDE",
    "conversationID": "67890-FGHIJ",
    "commission": {
      "rate": "10.00%",
      "grossAmount": 5000,
      "platformCommission": 500,
      "netAmount": 4500
    }
  }
}
```

## Callback Endpoints

### STK Push Callback

**Endpoint:** `POST /api/mpasa/callbacks/stk-push`  
**Method:** POST  
**Source:** M-Pesa (Safaricom)  
**Description:** Receives STK push result

**Payload:**
```json
{
  "Body": {
    "stkCallback": {
      "MerchantRequestID": "12345-67890",
      "CheckoutRequestID": "ws_CO_1234567890",
      "ResultCode": 0,
      "ResultDesc": "The service request is processed successfully.",
      "CallbackMetadata": {
        "Item": [
          {"Name": "Amount", "Value": 1000},
          {"Name": "MpesaReceiptNumber", "Value": "MDA1NDA1NDM2ODUw"},
          {"Name": "TransactionDate", "Value": "20230101120000"},
          {"Name": "PhoneNumber", "Value": 254712345678}
        ]
      }
    }
  }
}
```

**Response:**
```json
{
  "ResultCode": 0,
  "ResultDesc": "Callback received"
}
```

### B2C Result Callback

**Endpoint:** `POST /api/mpesa/callbacks/b2c`  
**Method:** POST  
**Source:** M-Pesa  
**Description:** Receives B2C transaction result

**Payload:**
```json
{
  "Body": {
    "ResultParameters": {
      "ResultParameter": [
        {"Key": "TransactionReceipt", "Value": "MDA5NDA5ODcw"},
        {"Key": "TransactionAmount", "Value": 4500},
        {"Key": "B2CRecipientIsRegisteredCustomer", "Value": "Y"},
        {"Key": "B2CChargesPaidAccountAvailableFunds", "Value": 100000},
        {"Key": "B2CRecipientPartyPublicName", "Value": "John Driver..."},
        {"Key": "transactionId", "Value": "12345-ABCDE"}
      ]
    }
  }
}
```

**Response:**
```json
{
  "ResultCode": 0,
  "ResultDesc": "B2C callback received"
}
```

## Commission Calculation

### Formula

```
Platform Commission = Gross Amount × Commission Rate
Net Amount = Gross Amount - Platform Commission
```

### Example (10% Commission)

| Gross Amount | Commission (10%) | Net Amount |
|--------------|------------------|------------|
| 1,000 KES    | 100 KES          | 900 KES    |
| 5,000 KES    | 500 KES          | 4,500 KES  |
| 10,000 KES   | 1,000 KES        | 9,000 KES  |
| 50,000 KES   | 5,000 KES        | 45,000 KES |

### Configuration

Default commission rate is 10% (0.10). Can be changed via environment variable:

```bash
PLATFORM_COMMISSION_RATE=0.15  # 15%
```

Or per transaction:

```json
{
  "commissionRate": 0.15  // 15%
}
```

## Security Best Practices

### 1. IP Whitelisting

Configure allowed IPs in Safaricom Developer Portal:
- Your server IP addresses
- Load balancer IP addresses

### 2. Callback Validation

Implement signature verification:

```javascript
// Validate M-Pesa callback signature
const validateSignature = (req) => {
  const signature = req.headers['x-mpesa-signature'];
  const payload = JSON.stringify(req.body);
  // Verify against shared secret
  return isValidSignature(signature, payload);
};
```

### 3. HTTPS Required

All callback URLs **must** use HTTPS in production:
- Install SSL certificate
- Redirect HTTP → HTTPS
- Use HSTS headers

### 4. Store Credentials Securely

**Never commit credentials to Git:**
```bash
# .gitignore
.env
*.env
secrets/
```

**Use environment variables:**
```bash
# Load from secure storage
export $(cat .env | xargs)
```

### 5. Rate Limiting

Implement rate limiting:

```javascript
const rateLimit = require('express-rate-limit');

const mpesaLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests'
});

app.use('/api/mpesa', mpesaLimiter);
```

## Testing

### Sandbox Testing

1. Use test credentials from Safaricom Developer Portal
2. Test with sandbox phone number: `254708374149`
3. Any amount works in sandbox
4. Simulate all result codes

### Test Result Codes

| Code | Description | Test Scenario |
|------|-------------|---------------|
| 0 | Success | Happy path |
| 1 | Insufficient funds | Declined |
| 2 | Invalid phone | Format error |
| 3 | Timeout | Network issue |
| 4 | Cancelled | User cancelled |

### Integration Tests

```javascript
describe('M-Pesa Integration', () => {
  it('should initiate STK push', async () => {
    const response = await request(app)
      .post('/api/mpesa/stk/push')
      .send({
        phoneNumber: '254708374149',
        amount: 1000
      });
    expect(response.status).toBe(201);
  });

  it('should handle callback', async () => {
    const response = await request(app)
      .post('/api/mpesa/callbacks/stk-push')
      .send(mockCallbackPayload);
    expect(response.status).toBe(200);
  });
});
```

## Error Handling

### Common Errors

| Error Code | Description | Solution |
|------------|-------------|----------|
| 400.002.01 | Invalid phone | Validate format |
| 400.002.02 | Insufficient funds | Check balance |
| 400.002.03 | Invalid credentials | Verify consumer key/secret |
| 400.002.04 | Amount exceeds limit | Max 150,000 KES for B2C |
| 500.001.01 | System error | Retry with exponential backoff |

### Retry Logic

```javascript
const retryWithBackoff = async (fn, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(Math.pow(2, i) * 1000);
    }
  }
};
```

## Monitoring

### Key Metrics

```javascript
// Track payment success rate
const metrics = {
  totalAttempts: 0,
  successfulPayments: 0,
  failedPayments: 0,
  successRate: 0
};

// Log to monitoring service
const logMetric = (metric, value) => {
  console.log(`M-Pesa ${metric}: ${value}`);
  // Send to Datadog, New Relic, etc.
};
```

### Health Check

```bash
# Check integration health
curl https://yourdomain.com/api/mpesa/health
```

**Response:**
```json
{
  "status": "ok",
  "service": "M-Pesa Integration",
  "environment": "sandbox",
  "features": {
    "stkPush": true,
    "b2cPayments": true,
    "escrowWithCommission": true,
    "commissionRate": "10%"
  }
}
```

## Production Checklist

- [ ] Update environment to `production`
- [ ] Configure production consumer key/secret
- [ ] Set production callback URLs
- [ ] Enable HTTPS on all endpoints
- [ ] Configure IP whitelisting
- [ ] Set up SSL certificates
- [ ] Enable rate limiting
- [ ] Configure monitoring/alerting
- [ ] Set up automated backups
- [ ] Test disaster recovery
- [ ] Review audit logs
- [ ] Verify compliance requirements

## Support & Resources

- **Safaricom Daraja API Docs**: [developer.safaricom.co.ke](https://developer.safaricom.co.ke)
- **CargoLinkKE Support**: support@cargolink.ke
- **API Status**: [status.cargolink.ke](https://status.cargolink.ke)

---
*Last Updated: 2026-04-25*
