const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/authMiddleware');
const wasteController = require('../controllers/wasteController');

router.post('/', auth, [
  body('description').optional().isString(),
  body('weightKg').optional().isNumeric()
], wasteController.createRequest);

router.get('/', auth, wasteController.getMyRequests);
router.get('/available', auth, wasteController.getAvailable);
router.post('/:id/assign', auth, wasteController.assignCollector);
router.patch('/:id/status', auth, wasteController.updateStatus);

module.exports = router;
