import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../model/user.js';

// GOOGLE OAUTH STRATEGY 
passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: "/api/auth/google/callback"
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails[0].value;

      // Check if user already exists
      let user = await User.findOne({ email });

      if (user) {
        // EXISTING USER 
        // Update OAuth info if not already set
        if (!user.googleId) {
          user.googleId = profile.id;
        }
        
        // Update auth provider
        user.authProvider = 'google';
        
        // Update profile picture if not set
        if (!user.profilePicture.url && profile.photos && profile.photos[0]) {
          user.profilePicture.url = profile.photos[0].value;
        }
        
        // Update name if not set
        if (!user.name && profile.displayName) {
          user.name = profile.displayName;
        }
        
        // Mark as verified (Google verified the email)
        user.isVerified = true;
        
        await user.save();
        return done(null, user);
      }

      //  NEW USER - CREATE ACCOUNT 
      
      // Generate username from email or Google profile
      let baseUsername = profile.displayName 
        ? profile.displayName.toLowerCase().replace(/\s+/g, '')
        : email.split('@')[0];
      
      // Ensure username is unique
      let userName = baseUsername;
      let counter = 1;
      while (await User.findOne({ userName })) {
        userName = `${baseUsername}${counter}`;
        counter++;
      }

      user = await User.create({
        googleId: profile.id,
        email: email,
        name: profile.displayName || email.split('@')[0],
        userName: userName,
        profilePicture: {
          url: profile.photos && profile.photos[0] ? profile.photos[0].value : '',
          publicId: ''
        },
        authProvider: 'google',
        isVerified: true,
        password: null,
        isProfileCompleted: false
      });

      done(null, user);
    } catch (error) {
      console.error('Google OAuth error:', error);
      done(error, null);
    }
  }
));

// GITHUB OAUTH STRATEGY 
passport.use(new GitHubStrategy({
    clientID: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackURL: "/api/auth/github/callback",
    scope: ['user:email']
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;
      
      if (!email) {
        return done(new Error('GitHub account must have a verified email address'), null);
      }

      let user = await User.findOne({ email });

      if (user) {
        // EXISTING USER 
        if (!user.githubId) {
          user.githubId = profile.id;
        }
        
        user.authProvider = 'github';
        
        if (!user.profilePicture.url && profile.photos && profile.photos[0]) {
          user.profilePicture.url = profile.photos[0].value;
        }
        
        if (!user.name && (profile.displayName || profile.username)) {
          user.name = profile.displayName || profile.username;
        }
        
        user.isVerified = true;
        
        await user.save();
        return done(null, user);
      }

      // NEW USER       
      let userName = profile.username || email.split('@')[0];
      
      // Ensure username is unique
      let counter = 1;
      let originalUserName = userName;
      while (await User.findOne({ userName })) {
        userName = `${originalUserName}${counter}`;
        counter++;
      }

      user = await User.create({
        githubId: profile.id,
        email: email,
        name: profile.displayName || profile.username || email.split('@')[0],
        userName: userName,
        profilePicture: {
          url: profile.photos && profile.photos[0] ? profile.photos[0].value : '',
          publicId: ''
        },
        authProvider: 'github',
        isVerified: true,
        password: null,
        isProfileCompleted: false
      });

      done(null, user);
    } catch (error) {
      console.error('GitHub OAuth error:', error);
      done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
