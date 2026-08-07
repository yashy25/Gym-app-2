const express = require('express');
const { protect } = require('../middleware/auth');
const { createLog, myLogs, stats, groupFeed, deleteLog } = require('../controllers/gymLogController');

const router = express.Router();
router.use(protect);

router.post('/', createLog);
router.get('/', myLogs);
router.get('/stats', stats);
router.get('/group/:groupId', groupFeed);
router.delete('/:id', deleteLog);

module.exports = router;
