export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
  static badRequest(msg, errors) { return new ApiError(400, msg, errors); }
  static notFound(msg = "Not found") { return new ApiError(404, msg); }
  static unprocessable(msg) { return new ApiError(422, msg); }
  static upstream(msg) { return new ApiError(502, msg); }
}
