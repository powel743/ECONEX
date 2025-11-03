const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const paymentController = require('../controllers/paymentController');

router.post('/stripe/create-intent', auth, paymentController.createStripePaymentIntent);
router.post('/mpesa/create', auth, paymentController.createMpesaPayment);
router.get('/me', auth, paymentController.getMyPayments);
router.post('/:paymentId/complete', auth, paymentController.markPaymentCompleted);

module.exports = router;
