import express from 'express';
import passport from '../../config/passport.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// GOOGLE OAUTH 
router.get('/google', 
  passport.authenticate('google', { 
    scope: ['profile', 'email'],
    session: false
  })
);

router.get('/google/callback', 
  passport.authenticate('google', { 
    session: false, 
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed` 
  }),
  (req, res) => {
    try {
      console.log('✅ Google OAuth callback successful');

      if (!process.env.CLIENT_SECRET_KEY) {
        console.error('❌ JWT_SECRET is not defined');
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=server_config_error`);
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: req.user._id, 
          email: req.user.email,
          userName: req.user.userName 
        },
        process.env.CLIENT_SECRET_KEY,
        { expiresIn: '7d' }
      );

      // Check if this is a new user or needs username setup
      const isNewUser = req.user.createdAt.getTime() > (Date.now() - 10000); 
      const needsUsername = !req.user.userName || req.user.userName === '';

      let redirectUrl;

      if (isNewUser || needsUsername) {
        // New user - Setup username
        redirectUrl = new URL(`${process.env.FRONTEND_URL}/setup-username`);
        redirectUrl.searchParams.set('token', token);
        redirectUrl.searchParams.set('provider', 'google');
        redirectUrl.searchParams.set('username', req.user.userName || ''); 
      } else {
        // Existing user with username - Direct to home
        redirectUrl = new URL(`${process.env.FRONTEND_URL}/`);
        redirectUrl.searchParams.set('token', token);
      }

      console.log('Redirecting to:', redirectUrl.pathname);
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_error`);
    }
  }
);

// GITHUB OAUTH 
router.get('/github', 
  passport.authenticate('github', { 
    scope: ['user:email'],
    session: false
  })
);

router.get('/github/callback', 
  passport.authenticate('github', { 
    session: false, 
    failureRedirect: `${process.env.FRONTEND_URL}/login?error=oauth_failed` 
  }),
  (req, res) => {
    try {
      console.log('GitHub OAuth callback successful');

      if (!process.env.CLIENT_SECRET_KEY) {
        console.error('JWT_SECRET is not defined');
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=server_config_error`);
      }

      const token = jwt.sign(
        { 
          userId: req.user._id, 
          email: req.user.email,
          userName: req.user.userName 
        },
        process.env.CLIENT_SECRET_KEY,
        { expiresIn: '7d' }
      );

      const isNewUser = req.user.createdAt.getTime() > (Date.now() - 10000);
      const needsUsername = !req.user.userName || req.user.userName === '';

      let redirectUrl;

      if (isNewUser || needsUsername) {
        redirectUrl = new URL(`${process.env.FRONTEND_URL}/setup-username`);
        redirectUrl.searchParams.set('token', token);
        redirectUrl.searchParams.set('provider', 'github');
        redirectUrl.searchParams.set('username', req.user.userName || '');
      } else {
        redirectUrl = new URL(`${process.env.FRONTEND_URL}/`);
        redirectUrl.searchParams.set('token', token);
      }

      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('OAuth callback error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=auth_error`);
    }
  }
);

export default router;
