const express = require('express');
const { passport, googleEnabled } = require('../config/passport');
const { signup, login, me, googleCallback, authStatus } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, me);
router.get('/status', authStatus);

if (googleEnabled) {
  router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
  router.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: '/login' }),
    googleCallback
  );
} else {
  router.get('/google', (req, res) => {
    res.status(503).json({ message: 'Google sign-in is not configured on this server yet.' });
  });
}

module.exports = router;
