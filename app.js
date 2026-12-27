if(process.env.NODE_ENV != "production") {
    require('dotenv').config();
}
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utilities/ExpressError.js");
const session = require("express-session");
const { MongoStore } = require('connect-mongo');
const flash = require("connect-flash");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");
const passport = require("passport");
const { csrfSynchronisedProtection, generateToken } = require("./utilities/csrf.js");

const isProduction = process.env.NODE_ENV === "production";
if(isProduction) {
    // Render/Railway run the app behind one proxy; needed for secure cookies.
    app.set("trust proxy", 1);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "/public")));

main()
.then((res) => {
    console.log("Connected to DB");
}).catch((err) => {
    console.log(err)
});

async function main() {
  await mongoose.connect(process.env.ATLASDB_URL);
}

const store = MongoStore.create({
    mongoUrl: process.env.ATLASDB_URL,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error", (err) => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

// Express-Sessions and with Cookies :
const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
        // Secure cookie only in production (https), so local http development still works.
        secure: isProduction,
        sameSite: "lax",
    },
};

app.use(session(sessionOptions));  
app.use(flash());

// Use Passport :
app.use(passport.initialize());
app.use(passport.session());

// Use Passport Local Strategy for login :
passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support.
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// CSRF protection for state-changing requests. Multipart listing forms are
// checked in routes/listing.js after Multer parses the form body, because
// the token is inside that body.
app.use((req, res, next) => {
    if(req.is("multipart/form-data")) {
        return next();
    }
    return csrfSynchronisedProtection(req, res, next);
});

app.use((req, res, next) => {
    res.locals.csrfToken = generateToken(req);
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    // Keep the navbar search text after searching (plain strings only).
    res.locals.searchQuery = typeof req.query.q === "string"
        ? req.query.q.trim().slice(0, 100)
        : "";

    next();
});

app.use("/listings", listingRouter); 
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);

app.all("/{*splat}", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

// CSRF error: show a friendly message instead of a server error.
app.use((err, req, res, next) => {
    if(err && err.code === "EBADCSRFTOKEN") {
        // CSRF check runs before the res.locals middleware, so set the
        // values the layout/navbar/flash views need before rendering.
        res.locals.csrfToken = generateToken(req);
        res.locals.success = [];
        res.locals.error = [];
        res.locals.currUser = req.user;
        res.locals.searchQuery = "";
        return res.status(403).render("./listings/error.ejs", {message: "Invalid or expired form token. Please go back, refresh the page, and try again."});
    }
    next(err);
});

// Error Handling MiddleWares :
app.use((err, req, res, next) => {
    let { status = 500, message = "Internal Server Error"} = err;
    // res.status(status).send(message);
    res.status(status).render("./listings/error.ejs", {message});
});

app.listen(process.env.PORT || 8080, () => {
    console.log("Server is listening on port : " + (process.env.PORT || 8080) + "");
});