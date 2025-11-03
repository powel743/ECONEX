const Payment = require('../models/Payment');
const WasteRequest = require('../models/WasteRequest');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Notification = require('../utils/notification');

exports.createStripePaymentIntent = async (req, res, next) => {
  try {
    const { requestId, amount, currency = 'KES' } = req.body;
    if (!requestId || !amount) return res.status(400).json({ message: 'Missing requestId or amount' });

    const payment = new Payment({
      request: requestId,
      payer: req.user.id,
      amount,
      currency,
      method: 'stripe',
      status: 'pending'
    });
    await payment.save();

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: currency.toLowerCase(),
      metadata: { paymentId: payment._id.toString(), requestId }
    });

    payment.providerResponse = { paymentIntentId: paymentIntent.id };
    await payment.save();

    res.json({ clientSecret: paymentIntent.client_secret, paymentId: payment._id });
  } catch (err) {
    next(err);
  }
};

exports.markPaymentCompleted = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const payment = await Payment.findById(paymentId);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });

    payment.status = 'completed';
    await payment.save();

    const payee = await User.findById(payment.payee);
    Notification.notifyPaymentReceived(payee, payment).catch(console.error);

    res.json(payment);
  } catch (err) {
    next(err);
  }
};

exports.createMpesaPayment = async (req, res, next) => {
  try {
    return res.status(501).json({ message: 'M-Pesa integration not implemented. Use daraja helper in utils/daraja.js' });
  } catch (err) {
    next(err);
  }
};

exports.getMyPayments = async (req, res, next) => {
  try {
    const payments = await Payment.find({ $or: [{ payer: req.user.id }, { payee: req.user.id }] }).sort({ createdAt: -1 });
    res.json(payments);
  } catch (err) {
    next(err);
  }
};
