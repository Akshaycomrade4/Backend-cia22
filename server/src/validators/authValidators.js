// Validation rules for sign-up and login (checked before the controller runs).
const { body } = require('express-validator');

const registerRules = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email').trim().isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('password').isLength({ min: 6, max: 100 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Enter a valid email address').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerRules, loginRules };
