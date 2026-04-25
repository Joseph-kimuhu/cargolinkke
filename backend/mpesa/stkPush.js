/**
 * M-Pesa STK Push (Lipa Na M-Pesa Online) Integration
 * Initiates customer payment requests via STK push
 */

const axios = require('axios');
const mpesaClient = require('./mpesaClient');
const config = require('../mpasa_config.js');

/**
 * Initiate STK push payment request
 * @param {object} paymentData - Payment details
 * @param {string} paymentData.phoneNumber - Customer phone number (254 format)
 * @param {number} paymentData.amount - Amount to charge (KES)
 * @param {string} paymentData.reference - Payment reference/order ID
 * @param {string} paymentData.description - Transaction description
 * @param {string} paymentData.truckId - Associated truck ID
 * @param {string} paymentData.cargoId - Associated cargo ID
 */
const initiateStkPush = async (paymentData) => {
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

  // Generate timestamp
  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
  
  // Shortcode (Lipa Na M-Pesa Online shortcode)
  const shortCode = paymentData.shortCode || '174379';
  
  // Generate password
  const password = mpesaClient.generatePassword(
    shortCode,
    config.lipaNaMpesaOnlinePassKey,
    timestamp
  );

  const requestData = {
    BusinessShortCode: shortCode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: 'CustomerPayBillOnline',
    Amount: Math.round(paymentData.amount), // Must be integer
    PartyA: phoneNumber,
    PartyB: shortCode,
    PhoneNumber: phoneNumber,
    CallBackURL: config.stkPushCallbackUrl,
    AccountReference: paymentData.reference || 'CargoLinkKE',
    TransactionDesc: paymentData.description || 'Cargo transportation payment'
  };

  try {
    console.log('Initiating STK Push:', {
      phoneNumber,
      amount: requestData.Amount,
      reference: requestData.AccountReference
    });

    const response = await mpesaClient.makeMpesaRequest(
      envConfig.stkPushUrl,
      requestData
    );

    console.log('STK Push Response:', response);

    return {
      success: true,
      checkoutRequestID: response.CheckoutRequestID,
      merchantRequestID: response.MerchantRequestID,
      customerMessage: 'STK push sent successfully. Please enter your PIN to complete payment.',
      responseCode: response.ResponseCode,
      responseDescription: response.ResponseDescription
    };
  } catch (error) {
    console.error('STK Push Error:', error.message);
    throw new Error(`Failed to initiate STK push: ${error.message}`);
  }
};

/**
 * Query STK push transaction status
 * @param {string} checkoutRequestID - Checkout request ID from STK push
 */
const queryStkPushStatus = async (checkoutRequestID) => {
  const envConfig = config[config.environment];
  if (!envConfig) {
    throw new Error(`Invalid M-Pesa environment: ${config.environment}`);
  }

  const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
  const shortCode = '174379';
  const password = mpesaClient.generatePassword(
    shortCode,
    config.lipaNaMpesaOnlinePassKey,
    timestamp
  );

  const requestData = {
    BusinessShortCode: shortCode,
    Password: password,
    Timestamp: timestamp,
    CheckoutRequestID: checkoutRequestID
  };

  try {
    const response = await mpesaClient.makeMpesaRequest(
      envConfig.stkPushQueryUrl,
      requestData
    );

    return {
      success: true,
      responseCode: response.ResponseCode,
      resultCode: response.ResultCode,
      resultDesc: response.ResultDesc,
      merchantRequestID: response.MerchantRequestID,
      checkoutRequestID: response.CheckoutRequestID,
      resultParameters: response.ResultParameters
    };
  } catch (error) {
    console.error('STK Push Query Error:', error.message);
    throw new Error(`Failed to query STK push status: ${error.message}`);
  }
};

module.exports = {
  initiateStkPush,
  queryStkPushStatus
};
