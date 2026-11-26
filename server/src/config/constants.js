// Fixed lists used by the models, validators and (copied into) the React app.
// Keeping them in one place means we only change them here.

const CATEGORIES = ['Equipment', 'Water', 'Wi-Fi', 'Electrical', 'Furniture', 'Cleanliness', 'Other'];

// The life cycle of an issue, in order.
const STATUSES = ['Open', 'Assigned', 'In Progress', 'Resolved'];

// Teams an admin can assign an issue to.
const DEPARTMENTS = ['IT Support', 'Plumbing', 'Electrical', 'Maintenance', 'Housekeeping'];

const ROLES = ['student', 'admin'];

module.exports = { CATEGORIES, STATUSES, DEPARTMENTS, ROLES };
