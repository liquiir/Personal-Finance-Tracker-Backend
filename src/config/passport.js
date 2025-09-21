import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import User from "../models/User.js";

dotenv.config()

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.error("Missing required environment variables for Google OAuth");
  process.exit(1);
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:5001/auth/google/callback",
      proxy: true
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        // Check if user already exists in our database
        let user = await User.findOne({ googleId: profile.id });
        
        if (!user) {
          // Create a new user if they don't exist
          user = await User.create({
            googleId: profile.id,
            email: profile.emails && profile.emails[0] ? profile.emails[0].value : `${profile.id}@unknown.com`,
            displayName: profile.displayName || profile.username,
            firstName: profile.name ? profile.name.givenName : '',
            lastName: profile.name ? profile.name.familyName : '',
            picture: profile.photos && profile.photos[0] ? profile.photos[0].value : '',
          });
        } else {
          user.lastLogin = Date.now();
          await user.save();
        }
        
        return done(null, user);
      } catch (error) {
        console.error("Error in Google strategy verification:", error);
        return done(error, null);
      }
    }
  )
);


passport.serializeUser((user, done) => {
  // Create a JWT with essential user information
  const payload = {
    id: user._id,
    googleId: user.googleId,
    email: user.email,
    displayName: user.displayName
  };
  
  // Sign the token with expiration
  const token = jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: "1d" } 
  );
  
  done(null, token);
});

passport.deserializeUser((token, done) => {
  try {
    // Verify and decode the JWT
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if we need to refresh the user data from DB
    User.findById(decoded.id)
      .then(user => {
        if (!user) {
          return done(null, false, { message: 'User not found' });
        }
        return done(null, user);
      })
      .catch(err => {
        return done(err, null);
      });
  } catch (err) {
    return done(err, null);
  }
});