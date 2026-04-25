/**
 * M-Pesa API Configuration for Safaricom Daraja API
 * Environment variables should be set in .env file
 */

module.exports = {
  // M-Pesa Environment: 'sandbox' or 'production'
  environment: process.env.MPESA_ENVIRONMENT || 'sandbox',
  
  // Consumer credentials from developer portal
  consumerKey: process.env.MPESA_CONSUMER_KEY,
  consumerSecret: process.env.MPESA_CONSUMER_SECRET,
  
  // Party IDs (Shortcodes)
  initiatorName: process.env.MPESA_INITIATOR_NAME || 'testapi',
  securityCredential: process.env.MPESA_SECURITY_CREDENTIAL,
  
  // Callbacks - Your server endpoints
  stkPushCallbackUrl: process.env.MPESA_STK_CALLBACK_URL,
  b2cResultCallbackUrl: process.env.MPESA_B2C_CALLBACK_URL,
  transactionStatusCallbackUrl: process.env.MPESA_TRANSACTION_STATUS_CALLBACK_URL,
  
  // Platform commission rate (10% default)
  platformCommissionRate: parseFloat(process.env.PLATFORM_COMMISSION_RATE) || 0.10,
  
  // STK Push specific
  stkPassKey: process.env.MPESA_STK_PASSPHRASE,
  lipaNaMpesaOnlinePassKey: process.env.MPESA_LIPA_NA_MPESA_PASSKEY,
  
  // B2C specific
  b2cInitiatorPassword: process.env.MPESA_B2C_INITIATOR_PASSWORD,
  
  // API Endpoints by environment
  sandbox: {
    baseUrl: 'https://sandbox.safaricom.co.ke',
    oauthUrl: 'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    stkPushUrl: 'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    stkPushQueryUrl: 'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
    b2cUrl: 'https://sandbox.safaricom.co.ke/mpesa/b2c/v1/paymentrequest',
    transactionStatusUrl: 'https://sandbox.safaricom.co.ke/mpesa/transactionstatus/v1/query',
    accountBalanceUrl: 'https://sandbox.safaricom.co.ke/mpesa/accountbalance/v1/query'
  },
  production: {
    baseUrl: 'https://api.safaricom.co.ke',
    oauthUrl: 'https://api.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
    stkPushUrl: 'https://api.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    stkPushQueryUrl: 'https://api.safaricom.co.ke/mpesa/stkpushquery/v1/query',
    b2cUrl: 'https://api.safaricom.co.ke/mpesa/b2c/v1/paymentrequest',
    transactionStatusUrl: 'https://api.safaricom.co.ke/mpesa/transactionstatus/v1/query',
    accountBalanceUrl: 'https://api.safaricom.co.ke/mpesa/accountbalance/v1/query'
  },
  
  // Timeouts
  timeout: parseInt(process.env.MPESA_TIMEOUT) || 30000, // 30 seconds
  
  // Retry configuration
  maxRetries: parseInt(process.env.MPESA_MAX_RETRIES) || 3,
  retryDelay: parseInt(process.env.MPESA_RETRY_DELAY) || 5000 // 5 seconds
};

// Validate required configuration
const validateConfig = () => {
  const requiredVars = [
    'MPESA_CONSUMER_KEY',
    'MPESA_CONSUMER_SECRET',
    'MPESA_INITIATOR_NAME',
    'MPESA_SECURITY_CREDENTIAL',
    'MPESA_STK_PASSPHRASE',
    'MPESA_LIPA_NA_MPESA_PASSKEY',
    'MPESA_STK_CALLBACK_URL',
    'MPESA_B2C_CALLBACK_URL',
    'MPESA_TRANSACTION_STATUS_CALLBACK_URL'
  ];
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.warn(`Warning: Missing environment variables: ${missingVars.join(', ')}`);
    console.warn('Some M-Pesa functionality may not work correctly.');
  }
  
  // Validate environment
  const validEnvironments = ['sandbox', 'production'];
  if (!validEnvironments.includes(process.env.MPESA_ENVIRONMENT)) {
    console.warn(`Warning: Invalid MPESA_ENVIRONMENT: ${process.env.MPESA_ENVIRONMENT}. Defaulting to 'sandbox'.`);
  }
  
  // Validate commission rate
  const commissionRate = parseFloat(process.env.PLATFORM_COMMISSION_RATE);
  if (isNaN(commissionRate) || commissionRate < 0 || commissionRate > 1) {
    console.warn(`Warning: Invalid PLATFORM_COMMISSION_RATE: ${process.env.PLATFORM_COMMISSION_RATE}. Must be between 0 and 1. Defaulting to 0.10.`);
  }
};

// Run validation if not in test environment
if (process.env.NODE_ENV !== 'test') {
  validateConfig();
}