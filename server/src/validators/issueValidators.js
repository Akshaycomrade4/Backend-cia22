const { body, param, query } = require('express-validator');
const { CATEGORIES, STATUSES, DEPARTMENTS } = require('../config/constants');

const idRule = param('id').isMongoId().withMessage('Invalid issue id');

const createIssueRules = [
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be 5–100 characters'),
  body('description').trim().isLength({ min: 10, max: 1000 }).withMessage('Description must be 10–1000 characters'),
  body('category').isIn(CATEGORIES).withMessage('Choose a valid category'),
  body('location').trim().isLength({ min: 2, max: 100 }).withMessage('Location must be 2–100 characters'),
];

const listIssuesRules = [
  query('status').optional().isIn(STATUSES).withMessage('Unknown status'),
  query('search').optional().trim().isLength({ max: 100 }).withMessage('Search text is too long'),
];

const assignRules = [idRule, body('assignedTo').isIn(DEPARTMENTS).withMessage('Choose a valid department')];

const statusRules = [
  idRule,
  body('status').isIn(STATUSES).withMessage('Choose a valid status'),
  body('note').optional().trim().isLength({ max: 300 }).withMessage('Note is too long'),
];

module.exports = { idRule, createIssueRules, listIssuesRules, assignRules, statusRules };
