// A custom error type that carries an HTTP status code.
// Controllers throw it (e.g. throw new AppError('Issue not found', 404))
// and the central error handler turns it into a JSON response.
class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details; // optional extra info, e.g. a list of validation errors
  }
}

module.exports = AppError;
