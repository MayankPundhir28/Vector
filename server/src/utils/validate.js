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

export function parseExamDate(value) {
  const date = typeof value === "string" ? new Date(value) : new Date(NaN);
  if (isNaN(date.getTime()) || date <= new Date()) {
    throw httpError("examDate must be a valid future date", 400);
  }
  return date;
}

export function parseDailyMinutes(value) {
  if (!Number.isInteger(value) || value < 30 || value > 960) {
    throw httpError("dailyMinutes must be a whole number from 30 to 960", 400);
  }
  return value;
}

export function parseGoal(value) {
  if (value === null) return null;
  if (typeof value !== "string") throw httpError("goal must be text", 400);
  return value.trim() || null;
}

export function parseList(value, field) {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.some((item) => !item || typeof item !== "object")) {
    throw httpError(`${field} must be an array of objects`, 400);
  }
  return value;
}
