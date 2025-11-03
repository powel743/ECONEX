const axios = require('axios');

const DARJA_BASE = 'https://sandbox.safaricom.co.ke';

async function getAccessToken() {
  throw new Error('Daraja getAccessToken not implemented. Add consumer key/secret and implement.');
}

async function stkPush({ phone, amount, accountRef, callbackUrl }) {
  throw new Error('Daraja STK Push not implemented in stub.');
}

module.exports = { getAccessToken, stkPush };
