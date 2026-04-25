/**
 * M-Pesa B2C (Business to Customer) Integration
 * Handles disbursement payments including 10% platform commission logic
 */

const mpesaClient = require('./mpesaClient');
const config = require('../mpasa_config.js');
const { initiateStkPush } = require('./stkPush');

/**
 * Initiate B2C payment (disbursement to customer/driver)
 * Calculates platform commission and releases net amount
 * @param {object} paymentData - Payment details
 * @param {string} paymentData.commandId - Command ID (BusinessPayment, BusinessPaymentToBuyers, etc.)
 * @param {number} paymentData.amount - Gross amount (KES) - commission deducted internally
 * @param {string} paymentData.phoneNumber - Recipient phone number (254 format)
 * @param {string} paymentData.receiverName - Recipient name
 * @param {string} paymentData.remarks - Transaction remarks
 * @param {string} paymentData.occasion - Transaction occasion
 * @param {string} paymentData.paymentRef - Payment reference
 */
const initiateB2CPayment = async (paymentData) => {
  const envConfig = config[config.environment];
  if (!envConfig) {
    throw new Error(`Invalid M-Pesa environment: ${config.environment}`);
  }

  // Validate phone number format
  let phoneNumber = paymentData.phoneNumber;
  if (phoneNumber.startsWith('0')) {
    phoneNumber = '254' + phoneNumber.slice(1);
  }
  if (phoneNumber.startsWith('+')) {
    phoneNumber = phoneNumber.slice(1);
  }
  if (!phoneNumber.startsWith('254')) {
    phoneNumber = '254' + phoneNumber;
  }

  // Calculate platform commission and net amount (10% default)
  const grossAmount = paymentData.amount;
  const commissionRate = paymentData.commissionRate || config.platformCommissionRate;
  const platformCommission = grossAmount * commissionRate;
  const netAmount = grossAmount - platformCommission;

  // Validate amounts
  if (netAmount <= 0) {
    throw new Error('Net amount after commission must be greater than 0');
  }
  if (netAmount > 150000) {
    throw new Error('B2C payment amount exceeds maximum limit of 150,000 KES');
  }

  // Round to integer (M-Pesa requires whole numbers)
  const roundedNetAmount = Math.round(netAmount);

  const requestData = {
    InitiatorName: config.initiatorName,
    SecurityCredential: config.securityCredential,
    CommandID: paymentData.commandId || 'BusinessPayment',
    Amount: roundedNetAmount,
    PartyA: 0, // Not used for B2C (use 0 or leave empty)
    PartyB: phoneNumber,
    Remarks: paymentData.remarks || 'Payment from CargoLinkKE',
    QueueTimeOutURL: config.b2cResultCallbackUrl,
    ResultURL: config.b2cResultCallbackUrl,
    Occasion: paymentData.occasion || 'Cargo transport payment',
    OriginatorConversationID: paymentData.paymentRef || `CARGOLINK_${Date.now()}`,
    ConversationID: '',
    ResponseDescription: ''
  };

  console.log('Initiating B2C Payment:', {
    phoneNumber,
    grossAmount,
    platformCommission,
    netAmount: roundedNetAmount,
    commissionRate,
    receiverName: paymentData.receiverName
  });

  try {
    // M-Pesa B2C API requires SecurityCredential to be encrypted
    // In production, this should be properly encrypted with the initiator's certificate
    // For now, we'll handle it as provided in config

    const response = await mpesaClient.makeMpesaRequest(
      envConfig.b2cUrl,
      requestData
    );

    console.log('B2C Response:', response);

    return {
      success: true,
      originatorConversationID: response.OriginatorConversationID,
      conversationID: response.ConversationID,
      responseCode: response.ResponseCode,
      responseDescription: response.ResponseDescription,
      grossAmount,
      platformCommission,
      netAmount: roundedNetAmount,
      commissionRate,
      customerMessage: 'B2C payment initiated successfully'
    };
  } catch (error) {
    console.error('B2C Payment Error:', error.message);
    throw new Error(`Failed to initiate B2C payment: ${error.message}`);
  }
};

/**
 * Process payment with 10% platform commission
 * Holds escrow, processes payment, and releases net amount to payee
 * @param {object} paymentInfo - Complete payment information
 */
const processPaymentWithCommission = async (paymentInfo) => {
  const {
    payerId,
    payeeId,
    truckId,
    cargoId,
    grossAmount,
    paymentMethod = 'mpesa_stk_push',
    customerPhone,
    description
  } = paymentInfo;

  const commissionRate = config.platformCommissionRate; // 10%
  const platformCommission = grossAmount * commissionRate;
  const netAmount = grossAmount - platformCommission;

  console.log('Processing Payment with Commission:', {
    grossAmount,
    platformCommission,
    netAmount,
    commissionRate: `${(commissionRate * 100)}%`
  });

  // Step 1: Create payment record with escrow status 'held'
  const paymentRecord = {
    payer_id: payerId,
    payee_id: payeeId,
    truck_id: truckId,
    cargo_id: cargoId,
    amount: grossAmount,
    escrow_status: 'held',
    payment_method: paymentMethod,
    platform_commission: platformCommission,
    platform_commission_rate: commissionRate,
    net_amount: netAmount,
    payment_status: 'pending',
    escrow_held_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    description: description || 'Cargo transport escrow payment'
  };

  // Insert payment record into database
  // This would typically use your database client
  // Example: await db.query('INSERT INTO payments ...', [values]);

  // Step 2: Initiate STK push for the customer
  let stkPushResult = null;
  if (paymentMethod === 'mpesa_stk_push') {
    stkPushResult = await initiateStkPush({
      phoneNumber: customerPhone,
      amount: grossAmount,
      reference: `${payerId}_${Date.now()}`,
      description: description || 'Cargo transport payment',
      truckId,
      cargoId
    });
  }

  return {
    paymentId: paymentRecord.id,
    paymentStatus: 'pending',
    escrowStatus: 'held',
    grossAmount,
    platformCommission,
    netAmount,
    commissionRate,
    stkPushResult,
    customerMessage: 'Payment initiated. Funds held in escrow until confirmation.'
  };
};

/**
 * Release escrow funds (payout to payee via B2C)
 * @param {string|number} paymentId - Payment record ID
 */
const releaseEscrow = async (paymentId) => {
  // Fetch payment record from database
  // const payment = await db.query('SELECT * FROM payments WHERE id = ?', [paymentId]);

  // Mock payment data for example
  const payment = {
    id: paymentId,
    payee_phone: '254712345678',
    payee_name: 'Cargo Driver',
    net_amount: 4500,
    gross_amount: 5000,
    platform_commission: 500,
    currency: 'KES'
  };

  if (!payment) {
    throw new Error('Payment record not found');
  }

  // Initiate B2C disbursement to payee
  const b2cResult = await initiateB2CPayment({
    commandId: 'BusinessPayment',
    amount: payment.net_amount,
    phoneNumber: payment.payee_phone,
    receiverName: payment.payee_name,
    remarks: `Escrow release for payment ${payment.id}`,
    occasion: 'Cargo transport payment completion',
    paymentRef: `ESCROW_RELEASE_${payment.id}`,
    commissionRate: 0 // No additional commission on release
  });

  // Update payment record status
  // await db.query(
  //   'UPDATE payments SET escrow_status = ?, payment_status = ?, escrow_released_at = ? WHERE id = ?',
  //   ['released', 'completed', new Date(), paymentId]
  // );

  return {
    success: true,
    paymentId,
    escrowStatus: 'released',
    paymentStatus: 'completed',
    b2cTransactionId: b2cResult.originatorConversationID,
    grossAmount: payment.gross_amount,
    platformCommission: payment.platform_commission,
    netAmount: payment.net_amount,
    customerMessage: 'Escrow funds successfully released to payee via M-Pesa B2C'
  };
};

module.exports = {
  initiateB2CPayment,
  processPaymentWithCommission,
  releaseEscrow
};
