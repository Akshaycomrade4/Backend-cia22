const express = require('express');
const c = require('../controllers/issueController');
const v = require('../validators/issueValidators');
const validate = require('../middleware/validate');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();
router.use(protect); // every issue route needs a logged-in user

router.get('/', v.listIssuesRules, validate, c.listIssues);
router.post('/', v.createIssueRules, validate, c.createIssue);
router.get('/:id', v.idRule, validate, c.getIssue);
router.post('/:id/confirm', v.idRule, validate, c.confirmIssue);
router.patch('/:id/assign', adminOnly, v.assignRules, validate, c.assignIssue);
router.patch('/:id/status', adminOnly, v.statusRules, validate, c.updateStatus);

module.exports = router;
