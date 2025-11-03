const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const bodyParser = require('body-parser');

router.post('/stripe', bodyParser.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Stripe webhook signature mismatch', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  switch (event.type) {
    case 'payment_intent.succeeded':
      {
        const pi = event.data.object;
        const paymentId = pi.metadata?.paymentId;
        if (paymentId) {
          await Payment.findByIdAndUpdate(paymentId, { status: 'completed', providerResponse: pi });
        }
      }
      break;
    case 'payment_intent.payment_failed':
      {
        const pi = event.data.object;
        const paymentId = pi.metadata?.paymentId;
        if (paymentId) {
          await Payment.findByIdAndUpdate(paymentId, { status: 'failed', providerResponse: pi });
        }
      }
      break;
    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  res.json({ received: true });
});

module.exports = router;
