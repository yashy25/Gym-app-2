const express = require('express');
const { protect } = require('../middleware/auth');
const { createGroup, myGroups, getGroup, joinGroup, leaveGroup } = require('../controllers/groupController');

const router = express.Router();
router.use(protect);

router.post('/', createGroup);
router.get('/', myGroups);
router.get('/:id', getGroup);
router.post('/join', joinGroup);
router.post('/:id/leave', leaveGroup);

module.exports = router;
