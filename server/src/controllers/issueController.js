// Issue logic: list, create, view, confirm, assign, update status.
const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');

// Load an issue with names filled in, or throw 404
async function findIssueOr404(id) {
  const issue = await Issue.findById(id).populate('reportedBy', 'name').populate('history.changedBy', 'name');
  if (!issue) throw new AppError('Issue not found', 404);
  return issue;
}

// GET /api/issues?status=&search=
async function listIssues(req, res) {
  const { status, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (search) {
    // escape regex characters so input like "C++" is searched literally
    const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { description: regex }, { location: regex }];
  }
  const issues = await Issue.find(filter).populate('reportedBy', 'name').sort({ createdAt: -1 });
  res.json({ issues });
}

// POST /api/issues
async function createIssue(req, res) {
  const { title, description, category, location } = req.body;
  const issue = await Issue.create({
    title, description, category, location,
    reportedBy: req.user._id,
    history: [{ status: 'Open', note: 'Issue reported', changedBy: req.user._id }],
  });
  res.status(201).json({ issue });
}

// GET /api/issues/:id
async function getIssue(req, res) {
  res.json({ issue: await findIssueOr404(req.params.id) });
}

// POST /api/issues/:id/confirm  -> "I'm facing this too"
async function confirmIssue(req, res) {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw new AppError('Issue not found', 404);

  const userId = req.user._id;
  if (issue.status === 'Resolved') throw new AppError('This issue is already resolved', 400);
  if (issue.reportedBy.equals(userId)) throw new AppError('You reported this issue', 400);
  if (issue.confirmedBy.some((id) => id.equals(userId))) {
    throw new AppError('You have already confirmed this issue', 409);
  }

  issue.confirmedBy.push(userId);
  await issue.save();
  res.json({ issue: await findIssueOr404(issue._id) });
}

// PATCH /api/issues/:id/assign  (admin)
async function assignIssue(req, res) {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw new AppError('Issue not found', 404);
  if (issue.status === 'Resolved') throw new AppError('Resolved issues cannot be reassigned', 400);

  issue.assignedTo = req.body.assignedTo;
  if (issue.status === 'Open') issue.status = 'Assigned';
  issue.history.push({ status: issue.status, note: `Assigned to ${issue.assignedTo}`, changedBy: req.user._id });
  await issue.save();
  res.json({ issue: await findIssueOr404(issue._id) });
}

// PATCH /api/issues/:id/status  (admin)
async function updateStatus(req, res) {
  const issue = await Issue.findById(req.params.id);
  if (!issue) throw new AppError('Issue not found', 404);

  const { status, note } = req.body;
  if (issue.status === status) throw new AppError(`Issue is already "${status}"`, 400);
  if (['Assigned', 'In Progress'].includes(status) && !issue.assignedTo) {
    throw new AppError('Assign the issue to a department first', 400);
  }
  if (status === 'Open') issue.assignedTo = null; // reopening clears the assignment

  issue.status = status;
  issue.history.push({ status, note: note || `Status changed to ${status}`, changedBy: req.user._id });
  await issue.save();
  res.json({ issue: await findIssueOr404(issue._id) });
}

module.exports = { listIssues, createIssue, getIssue, confirmIssue, assignIssue, updateStatus };
