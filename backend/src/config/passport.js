const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

const googleEnabled = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

if (googleEnabled) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          let user = await User.findOne({ googleId: profile.id }).select('+googleId');
          if (!user) {
            const email = profile.emails && profile.emails[0] && profile.emails[0].value;
            user = email ? await User.findOne({ email }) : null;
          }

          if (user) {
            if (!user.googleId) {
              user.googleId = profile.id;
              user.authProvider = 'google';
              await user.save();
            }
          } else {
            user = await User.create({
              name: profile.displayName || 'New User',
              email: profile.emails && profile.emails[0] && profile.emails[0].value,
              googleId: profile.id,
              authProvider: 'google',
              avatarUrl: (profile.photos && profile.photos[0] && profile.photos[0].value) || '',
            });
          }

          return done(null, user);
        } catch (err) {
          return done(err, null);
        }
      }
    )
  );
} else {
  console.warn('[auth] GOOGLE_CLIENT_ID/SECRET not set — Google sign-in is disabled until configured.');
}

module.exports = { passport, googleEnabled };
