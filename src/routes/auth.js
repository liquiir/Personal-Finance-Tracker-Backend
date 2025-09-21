import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";

const router = express.Router();

// Google OAuth initiation
router.get("/google", (req, res, next) => {
  passport.authenticate("google", { 
    scope: ["profile", "email"],
    prompt: "select_account", 
    accessType: "offline"     // Request a refresh token
  })(req, res, next);
});

// Google OAuth callback
router.get(
  "/google/callback",
  (req, res, next) => {
    // Handle potential error from Google
    if (req.query.error) {
      return res.redirect("/auth/login-failed");
    }
    
    passport.authenticate("google", { 
      failureRedirect: "/auth/login-failed"
    })(req, res, next);
  },
  (req, res) => {
    try {
      // Get token from session
      const token = req.session && req.session.passport ? req.session.passport.user : null;
      
      if (!token) {
        return res.redirect("/auth/login-failed");
      }
      
      // Redirect to frontend with token
      const redirectUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/auth/success?token=${token}`;
      res.redirect(redirectUrl);
    } catch (error) {
      console.error("Authentication callback error:", error);
      res.redirect("/auth/login-failed");
    }
  }
);

// Authentication failure route
router.get("/login-failed", (req, res) => {
  res.status(401).json({
    success: false,
    message: "Authentication failed"
  });
});

// Get current user info
router.get("/user", (req, res) => {
  if (req.isAuthenticated()) {
    // Return user info without sensitive data
    const { _id, googleId, email, displayName, firstName, lastName, picture } = req.user;
    res.json({
      isAuthenticated: true,
      user: { _id, googleId, email, displayName, firstName, lastName, picture }
    });
  } else {
    res.json({
      isAuthenticated: false,
      user: null
    });
  }
});

// Logout route
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      console.error("Logout error:", err);
      return res.status(500).json({ message: "Error logging out" });
    }
    
    req.session.destroy((err) => {
      if (err) {
        console.error("Session destruction error:", err);
      }
      
      res.clearCookie("connect.sid");
      res.json({ success: true, message: "Logged out successfully" });
    });
  });
});

export default router;