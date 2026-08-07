const express = require('express');
const { protect } = require('../middleware/auth');
const { syncHealthData, myHealthData, disconnect } = require('../controllers/healthController');

const router = express.Router();
router.use(protect);

router.post('/sync', syncHealthData);
router.get('/', myHealthData);
router.post('/disconnect', disconnect);

module.exports = router;
