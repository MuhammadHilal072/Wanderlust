const express = require("express");
const router = express.Router();
const wrapAsync = require("../utilities/wrapAsync");
const passport = require("passport");
const {saveRedirectUrl} = require("../middleware.js");
const { rateLimit } = require("express-rate-limit");

// Slow down password guessing: max 20 failed login/signup attempts
// per IP in 15 minutes. Successful attempts are not counted.
// (Failed login redirects with 302, so success is checked by req.user.)
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req, res) => Boolean(req.user),
    handler: (req, res) => {
        req.flash("error", "Too many attempts. Please wait 15 minutes and try again.");
        res.redirect(req.originalUrl);
    },
});

const userController = require("../controllers/users.js");


// 1.Signup Page, 2.Signup Process: 
router
.route("/signup")
.get(userController.renderSignupForm)
.post(authLimiter, wrapAsync(userController.signup));

// 1.Login Page, 2.Login Process:
router
.route("/login")
.get(userController.renderLoginForm)
.post(authLimiter, saveRedirectUrl,
passport.authenticate("local", {
    failureRedirect: "/login", 
    failureFlash: true
}),
userController.login
);  

// 1.Logout Process :
router.post("/logout", userController.logout);

module.exports = router;

