const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const adminController = require('../controllers/adminController');

router.get('/reports/collected-kg', auth, adminController.aggregatedCollectedKg);

module.exports = router;
