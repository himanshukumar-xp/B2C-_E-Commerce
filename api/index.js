// Vercel serverless entry point: all /api/* requests are rewritten here
// (see rewrites in vercel.json) and handled by the Express app.
// server.js skips app.listen() when process.env.VERCEL is set.
module.exports = require('../backend/server');
