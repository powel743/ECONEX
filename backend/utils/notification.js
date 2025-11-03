const twilio = require('twilio');
const admin = require('firebase-admin');

let twClient;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  twClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert(require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH))
    });
  } catch (err) {
    console.warn('Firebase init failed', err.message);
  }
}

async function sendSMS(to, body) {
  if (!twClient) {
    console.warn('Twilio not configured; SMS not sent:', to, body);
    return;
  }
  return twClient.messages.create({
    body,
    from: process.env.TWILIO_PHONE_NUMBER,
    to
  });
}

async function sendPush(token, payload) {
  if (!admin.apps.length) {
    console.warn('FCM not configured; push not sent.');
    return;
  }
  return admin.messaging().sendToDevice(token, { notification: payload });
}

module.exports = {
  notifyCollectorNewRequest: async (collector, requestDoc) => {
    const msg = `New pickup: ${requestDoc.description || 'waste'} at ${requestDoc.pickupAddress || 'unknown'}. ${requestDoc.weightKg || ''}kg`;
    if (collector.phone) await sendSMS(collector.phone, msg).catch(console.error);
    const token = collector.metadata?.fcmToken;
    if (token) await sendPush(token, { title: 'New Pickup', body: msg }).catch(console.error);
  },

  notifyUserCollectorAssigned: async (user, requestDoc) => {
    const msg = `Collector assigned for your pickup: ${requestDoc.description}. Status: ${requestDoc.status}`;
    if (user.phone) await sendSMS(user.phone, msg).catch(console.error);
    const token = user.metadata?.fcmToken;
    if (token) await sendPush(token, { title: 'Collector assigned', body: msg }).catch(console.error);
  },

  notifyUserStatusChange: async (user, requestDoc) => {
    const msg = `Your pickup (${requestDoc.description}) status changed to ${requestDoc.status}`;
    if (user.phone) await sendSMS(user.phone, msg).catch(console.error);
    const token = user.metadata?.fcmToken;
    if (token) await sendPush(token, { title: 'Pickup update', body: msg }).catch(console.error);
  },

  notifyPaymentReceived: async (user, payment) => {
    const msg = `Payment of ${payment.amount} ${payment.currency} received.`;
    if (!user) return;
    if (user.phone) await sendSMS(user.phone, msg).catch(console.error);
    const token = user.metadata?.fcmToken;
    if (token) await sendPush(token, { title: 'Payment received', body: msg }).catch(console.error);
  }
};
