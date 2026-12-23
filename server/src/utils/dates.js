// Study days are calendar dates, stored as midnight UTC of that date.
const DAY_MS = 24 * 60 * 60 * 1000;

export function today(now = new Date()) {
  const timeZone = process.env.APP_TIMEZONE || "Asia/Kolkata";
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  return new Date(`${date}T00:00:00.000Z`);
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * DAY_MS);
}

// Every study day from `start` up to the day before the exam.
export function studyDays(start, examDate) {
  const days = [];
  const exam = examDate.toISOString().slice(0, 10);
  for (let d = start; d.toISOString().slice(0, 10) < exam; d = addDays(d, 1)) {
    days.push(d);
  }
  return days;
}
