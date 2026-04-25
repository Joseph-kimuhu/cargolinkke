const db = require('../db');

const handleStkPushCallback = async (req, res) => {
  try {
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Callback received' });
    processStkPushCallbackAsync(req.body);
  } catch (error) {
    console.error('STK Push Callback Error:', error);
    res.status(500).json({ ResultCode: 1, ResultDesc: 'Callback processing failed' });
  }
};

const processStkPushCallbackAsync = async (callbackData) => {
  try {
    const { Body: { stkCallback: { CheckoutRequestID, ResultCode, ResultDesc, CallbackMetadata } } } = callbackData;

    let metadata = {};
    if (CallbackMetadata?.Item) {
      CallbackMetadata.Item.forEach(item => { metadata[item.Name] = item.Value; });
    }

    const { MpesaReceiptNumber, PhoneNumber, Amount } = metadata;

    if (ResultCode === 0) {
      await db.query(
        `UPDATE payments SET
           payment_status = 'completed',
           mpesa_receipt_number = $1,
           mpesa_phone_number = $2
         WHERE mpesa_transaction_id = $3`,
        [MpesaReceiptNumber, String(PhoneNumber), CheckoutRequestID]
      );
      console.log(`✅ STK payment confirmed: ${MpesaReceiptNumber} KES ${Amount}`);
    } else {
      await db.query(
        "UPDATE payments SET payment_status = 'failed' WHERE mpesa_transaction_id = $1",
        [CheckoutRequestID]
      );
      console.log(`❌ STK payment failed: ${CheckoutRequestID} — ${ResultDesc}`);
    }
  } catch (error) {
    console.error('Error processing STK callback:', error);
  }
};

const handleB2cCallback = async (req, res) => {
  try {
    res.status(200).json({ ResultCode: 0, ResultDesc: 'B2C callback received' });
    processB2cCallbackAsync(req.body);
  } catch (error) {
    console.error('B2C Callback Error:', error);
    res.status(500).json({ ResultCode: 1, ResultDesc: 'B2C callback processing failed' });
  }
};

const processB2cCallbackAsync = async (callbackData) => {
  try {
    const { Body: { Result: { ResultCode, ResultDesc, OriginatorConversationID, ResultParameters: { ResultParameter } = {} } = {} } = {} } = callbackData;

    let results = {};
    if (Array.isArray(ResultParameter)) {
      ResultParameter.forEach(p => { results[p.Key] = p.Value; });
    }

    const { TransactionReceipt, TransactionAmount } = results;

    if (String(ResultCode) === '0') {
      await db.query(
        `UPDATE payments SET
           escrow_status = 'released',
           payment_status = 'completed',
           mpesa_receipt_number = COALESCE($1, mpesa_receipt_number),
           escrow_released_at = NOW()
         WHERE mpesa_transaction_id = $2`,
        [TransactionReceipt || null, OriginatorConversationID]
      );
      console.log(`✅ B2C disbursement confirmed: KES ${TransactionAmount}`);
    } else {
      console.log(`❌ B2C disbursement failed: ${ResultDesc}`);
    }
  } catch (error) {
    console.error('Error processing B2C callback:', error);
  }
};

const handleTransactionStatusCallback = async (req, res) => {
  try {
    res.status(200).json({ ResultCode: 0, ResultDesc: 'Status callback received' });
    console.log('Transaction status update:', req.body);
  } catch (error) {
    console.error('Transaction Status Callback Error:', error);
    res.status(500).json({ ResultCode: 1, ResultDesc: 'Status callback processing failed' });
  }
};

const validateMpesaCallback = (req, res, next) => {
  const signature = req.headers['x-mpesa-signature'];
  if (signature) console.log('M-Pesa callback signature:', signature);
  next();
};

module.exports = {
  handleStkPushCallback,
  processStkPushCallbackAsync,
  handleB2cCallback,
  processB2cCallbackAsync,
  handleTransactionStatusCallback,
  validateMpesaCallback
};
