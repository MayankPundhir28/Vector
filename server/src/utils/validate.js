export function httpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function cleanTitle(value, field = "title") {
  if (typeof value !== "string" || !value.trim()) {
    throw httpError(`${field} is required`, 400);
  }
  return value.trim();
}

// 1 = weakest, 5 = strongest. Defaults to 3 when not given.
export function parseRating(value) {
  if (value === undefined) return 3;
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw httpError("weaknessRating must be an integer from 1 to 5", 400);
  }
  return value;
}
