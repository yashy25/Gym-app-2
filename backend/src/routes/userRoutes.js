const express = require('express');
const { protect } = require('../middleware/auth');
const {
  updateProfile,
  searchUsers,
  sendFriendRequest,
  respondFriendRequest,
  listFriends,
} = require('../controllers/userController');

const router = express.Router();
router.use(protect);

router.put('/profile', updateProfile);
router.get('/search', searchUsers);
router.get('/friends', listFriends);
router.post('/friends/:userId/request', sendFriendRequest);
router.post('/friends/:userId/respond', respondFriendRequest);

module.exports = router;
