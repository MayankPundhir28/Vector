import test from "node:test";
import assert from "node:assert/strict";
import { buildSchedule } from "../src/utils/scheduler.js";
import { today, studyDays, addDays } from "../src/utils/dates.js";

const start = new Date("2027-01-01T00:00:00.000Z");
const days = (n) => Array.from({ length: n }, (_, i) => addDays(start, i));
const minutes = (sessions, id) =>
  sessions.filter((s) => s.topicId === id).reduce((a, s) => a + s.duration, 0);
const topics = [
  { id: "weak", weaknessRating: 1 },
  { id: "strong", weaknessRating: 5 },
];

test("splits time by 6 - weaknessRating", () => {
  const s = buildSchedule({ topics, days: days(6), dailyMinutes: 60 });
  assert.equal(minutes(s, "weak"), 300);
  assert.equal(minutes(s, "strong"), 60);
});

test("never exceeds the daily limit", () => {
  const s = buildSchedule({ topics, days: days(10), dailyMinutes: 100, usedToday: 60 });
  for (const [i, day] of days(10).entries()) {
    const total = s.filter((x) => +x.scheduledAt === +day).reduce((a, x) => a + x.duration, 0);
    assert.ok(total <= (i === 0 ? 30 : 90));
  }
});

test("covers the weakest topic when time is very short", () => {
  const s = buildSchedule({ topics: [...topics].reverse(), days: days(1), dailyMinutes: 30 });
  assert.deepEqual(s.map((x) => x.topicId), ["weak"]);
});

test("completed time counts towards a topic's share", () => {
  const s = buildSchedule({
    topics: [{ ...topics[0], doneMinutes: 300 }, topics[1]],
    days: days(2),
    dailyMinutes: 30,
  });
  assert.equal(minutes(s, "strong"), 60);
  assert.equal(minutes(s, "weak"), 0);
});

test("study days stop before the exam day, and today follows the timezone", () => {
  assert.equal(studyDays(start, new Date("2027-01-04T09:00:00Z")).length, 3);
  assert.equal(studyDays(start, start).length, 0);
  assert.equal(today(new Date("2026-12-31T20:00:00Z")).toISOString().slice(0, 10), "2027-01-01");
});
