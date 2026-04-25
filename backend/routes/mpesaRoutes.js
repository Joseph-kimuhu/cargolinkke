const express = require('express');
const router = express.Router();
const db = require('../db');
const stkPushService = require('../mpesa/stkPush');
const b2cService = require('../mpesa/b2c');
const callbacks = require('../mpesa/callbacks');

router.post('/stk/push', async (req, res) => {
  try {
    const { phoneNumber, amount, reference, description, truckId, cargoId } = req.body;

    if (!phoneNumber || !amount) return res.status(400).json({ error: 'Phone number and amount are required' });
    if (amount < 1) return res.status(400).json({ error: 'Amount must be at least 1 KES' });

    const result = await stkPushService.initiateStkPush({
      phoneNumber, amount,
      reference: reference || `CARGOLINK_${Date.now()}`,
      description: description || 'CargoLinkKE transportation payment',
      truckId, cargoId
    });

    res.status(201).json({
      success: true,
      message: 'STK push initiated successfully',
      data: result,
      instructions: 'Please enter your M-Pesa PIN on the popup screen to complete payment'
    });
  } catch (error) {
    console.error('STK Push Route Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/stk/query', async (req, res) => {
  try {
    const { checkoutRequestID } = req.body;
    if (!checkoutRequestID) return res.status(400).json({ error: 'CheckoutRequestID is required' });

    const result = await stkPushService.queryStkPushStatus(checkoutRequestID);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error('STK Query Route Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/b2c/pay', async (req, res) => {
  try {
    const { commandId, amount, phoneNumber, receiverName, remarks, occasion, commissionRate } = req.body;

    if (!phoneNumber || !amount || !receiverName) {
      return res.status(400).json({ error: 'Phone number, amount, and receiver name are required' });
    }
    if (amount < 1) return res.status(400).json({ error: 'Amount must be at least 1 KES' });
    if (amount > 150000) return res.status(400).json({ error: 'B2C payment amount cannot exceed 150,000 KES' });

    const rate = commissionRate || 0.10;
    const result = await b2cService.initiateB2CPayment({
      commandId, amount, phoneNumber, receiverName,
      remarks: remarks || `B2C payment to ${receiverName}`,
      occasion: occasion || 'CargoLinkKE platform commission payment',
      paymentRef: `B2C_${Date.now()}`,
      commissionRate: rate
    });

    res.status(201).json({ success: true, message: 'B2C payment initiated successfully', data: result });
  } catch (error) {
    console.error('B2C Payment Route Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/payments/process', async (req, res) => {
  try {
    const { payerId, payeeId, truckId, cargoId, amount, customerPhone, paymentMethod = 'mpesa_stk_push', description } = req.body;

    if (!payerId || !payeeId || !amount || !customerPhone) {
      return res.status(400).json({ error: 'Payer ID, payee ID, amount, and customer phone are required' });
    }
    if (amount < 1) return res.status(400).json({ error: 'Amount must be at least 1 KES' });

    const commissionRate = 0.10;
    const platformCommission = amount * commissionRate;
    const netAmount = amount - platformCommission;
    const escrowHeldUntil = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    let stkPushResult = null;
    let checkoutRequestID = null;

    if (paymentMethod === 'mpesa_stk_push') {
      stkPushResult = await stkPushService.initiateStkPush({
        phoneNumber: customerPhone, amount,
        reference: `PAY_${payerId}_${Date.now()}`,
        description: description || 'Escrow payment for cargo transport',
        truckId, cargoId
      });
      checkoutRequestID = stkPushResult.checkoutRequestID;
    }

    const { rows } = await db.query(
      `INSERT INTO payments
         (payer_id, payee_id, truck_id, cargo_id, amount, payment_method,
          platform_commission, platform_commission_rate, net_amount,
          escrow_status, payment_status, escrow_held_until, description, mpesa_transaction_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'held','pending',$10,$11,$12)
       RETURNING *`,
      [payerId, payeeId, truckId || null, cargoId || null, amount, paymentMethod,
       platformCommission, commissionRate, netAmount,
       escrowHeldUntil, description || 'Escrow payment for cargo transport', checkoutRequestID]
    );

    const payment = rows[0];

    res.status(201).json({
      success: true,
      message: 'Payment initiated successfully',
      data: {
        payment: {
          id: payment.id,
          status: payment.payment_status,
          escrowStatus: payment.escrow_status,
          grossAmount: amount,
          netAmount,
          platformCommission,
          commissionRate: '10%',
          paymentMethod,
          escrowHeldUntil
        },
        stkPushResult
      }
    });
  } catch (error) {
    console.error('Payment Process Route Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/payments/:id/release', async (req, res) => {
  try {
    const { id } = req.params;
    const { confirmRelease } = req.body;

    if (!confirmRelease) {
      return res.status(400).json({ error: 'Please confirm escrow release by setting confirmRelease to true' });
    }

    const { rows } = await db.query(
      `SELECT p.*, u.phone AS payee_phone, u.name AS payee_name
       FROM payments p JOIN users u ON u.id = p.payee_id WHERE p.id = $1`,
      [id]
    );

    if (!rows.length) return res.status(404).json({ error: 'Payment record not found' });

    const payment = rows[0];

    if (payment.escrow_status !== 'held') {
      return res.status(400).json({ error: `Cannot release escrow: current status is ${payment.escrow_status}` });
    }
    if (payment.payment_status !== 'completed') {
      return res.status(400).json({ error: 'Cannot release escrow: payment not yet completed' });
    }

    const b2cResult = await b2cService.initiateB2CPayment({
      commandId: 'BusinessPayment',
      amount: Number(payment.net_amount),
      phoneNumber: payment.payee_phone,
      receiverName: payment.payee_name,
      remarks: `Escrow release for payment ${payment.id}`,
      occasion: 'Escrow fund release after delivery completion',
      paymentRef: `ESCROW_RELEASE_${payment.id}`,
      commissionRate: 0
    });

    await db.query(
      `UPDATE payments SET
         escrow_status = 'released',
         payment_status = 'completed',
         escrow_released_at = NOW(),
         mpesa_transaction_id = COALESCE($1, mpesa_transaction_id)
       WHERE id = $2`,
      [b2cResult.originatorConversationID || null, id]
    );

    res.json({
      success: true,
      message: 'Escrow funds released successfully',
      data: {
        paymentId: id,
        escrowStatus: 'released',
        grossAmount: payment.amount,
        netAmount: payment.net_amount,
        platformCommission: payment.platform_commission,
        b2cTransaction: b2cResult,
        releasedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Escrow Release Route Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.post('/callbacks/stk-push', callbacks.validateMpesaCallback, callbacks.handleStkPushCallback);
router.post('/callbacks/b2c', callbacks.validateMpesaCallback, callbacks.handleB2cCallback);
router.post('/callbacks/transaction-status', callbacks.validateMpesaCallback, callbacks.handleTransactionStatusCallback);

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'M-Pesa Integration',
    environment: process.env.MPESA_ENVIRONMENT || 'sandbox',
    features: { stkPush: true, b2cPayments: true, escrowWithCommission: true, commissionRate: '10%' },
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
