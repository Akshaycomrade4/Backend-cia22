// Central error handling. Every error thrown anywhere in a route ends up here,
// so the client always receives the same JSON shape:
//   { "error": "message", "details": [ ...optional field errors ] }

// 404 for routes that don't exist
function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong';
  let details = err.details;

  // Invalid MongoDB id, e.g. /api/issues/abc
  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose schema validation failed
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Please fix the highlighted fields';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  }

  // Duplicate unique value (e.g. email already registered)
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `That ${field} is already in use`;
  }

  // Badly formed JSON in the request body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body is not valid JSON';
  }

  // Unexpected bugs: log them, but don't leak internal details to users
  if (status === 500) {
    console.error(err);
    message = 'Internal server error';
  }

  res.status(status).json({ error: message, ...(details && { details }) });
}

module.exports = { notFound, errorHandler };
