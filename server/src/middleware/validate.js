// Runs after the express-validator rules on a route.
// If any rule failed, stop here and send a 400 with the list of problems.
const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

function validate(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const details = result.array().map((e) => ({ field: e.path, message: e.msg }));
    throw new AppError('Please fix the highlighted fields', 400, details);
  }
  next();
}

module.exports = validate;
