// Authentication middleware.
// protect   -> the request must carry a valid JWT ("Authorization: Bearer <token>")
// adminOnly -> the logged-in user must be an admin
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');

async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('Please log in to continue', 401);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError('Your session has expired. Please log in again', 401);
  }

  const user = await User.findById(payload.id);
  if (!user) throw new AppError('User no longer exists', 401);

  req.user = user; // available to every controller after this
  next();
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    throw new AppError('Only admins can do this', 403);
  }
  next();
}

module.exports = { protect, adminOnly };
