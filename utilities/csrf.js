const { csrfSync } = require("csrf-sync");

// Synchroniser-token CSRF protection. The token is stored in the session
// and sent back by every form as a hidden "_csrf" field.
const { csrfSynchronisedProtection, generateToken } = csrfSync({
    getTokenFromRequest: (req) => req.body && req.body._csrf,
});

module.exports = { csrfSynchronisedProtection, generateToken };
