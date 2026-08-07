const express = require('express');
const { protect } = require('../middleware/auth');
const { generatePlan } = require('../controllers/aiController');

const router = express.Router();
router.use(protect);

router.post('/generate-plan', generatePlan);

module.exports = router;
