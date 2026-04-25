/**
 * M-Pesa Client - Handles OAuth token management and API calls
 * Uses Safaricom Daraja API
 */

const axios = require('axios');
const qs = require('querystring');
const config = require('../mpasa_config.js');

// In-memory token cache (use Redis in production)
let tokenCache = {
  accessToken: null,
  expiresAt: null
};

/**
 * Get OAuth access token from M-Pesa
 * Implements token caching to avoid excessive API calls
 */
const getAccessToken = async () => {
  // Return cached token if still valid (with 60 second buffer)
  if (tokenCache.accessToken && tokenCache.expiresAt > Date.now() + 60000) {
    return tokenCache.accessToken;
  }

  const envConfig = config[config.environment];
  if (!envConfig) {
    throw new Error(`Invalid M-Pesa environment: ${config.environment}`);
  }

  try {
    const auth = Buffer.from(
      `${config.consumerKey}:${config.consumerSecret}`
    ).toString('base64');

    const response = await axios.get(envConfig.oauthUrl, {
      headers: {
        'Authorization': `Basic ${auth}`,
        'Content-Type': 'application/json'
      },
      timeout: config.timeout
    });

    if (response.data.access_token) {
      tokenCache.accessToken = response.data.access_token;
      // Tokens typically expire in 1 hour (3600 seconds)
      tokenCache.expiresAt = Date.now() + (response.data.expires_in * 1000 || 3600000);
      return tokenCache.accessToken;
    } else {
      throw new Error('No access token in M-Pesa response');
    }
  } catch (error) {
    console.error('M-Pesa OAuth Error:', error.message);
    throw new Error(`Failed to obtain M-Pesa access token: ${error.message}`);
  }
};

/**
 * Make an authenticated API call to M-Pesa
 * @param {string} url - Target endpoint URL
 * @param {object} data - Request payload
 * @param {string} method - HTTP method
 */
const makeMpesaRequest = async (url, data, method = 'POST') => {
  try {
    const accessToken = await getAccessToken();
    const timestamp = new Date().toISOString().replace(/[^0-9]/g, '').slice(0, -3);
    
    const headers = {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    };

    const response = await axios({
      method,
      url,
      data,
      headers,
      timeout: config.timeout
    });

    return response.data;
  } catch (error) {
    console.error('M-Pesa API Error:', {
      url,
      error: error.message,
      response: error.response?.data
    });
    throw new Error(`M-Pesa API call failed: ${error.message}`);
  }
};

/**
 * Generate M-Pesa password for STK push
 * Password = base64(ShortCode + PassKey + Timestamp)
 */
const generatePassword = (shortCode, passKey, timestamp) => {
  const data = Buffer.from(`${shortCode}${passKey}${timestamp}`).toString('base64');
  return data;
};

/**
 * Invalidate the cached access token
 */
const invalidateToken = () => {
  tokenCache.accessToken = null;
  tokenCache.expiresAt = null;
};

module.exports = {
  getAccessToken,
  makeMpesaRequest,
  generatePassword,
  invalidateToken
};
