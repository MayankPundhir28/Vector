import prisma from "../config/prisma.js";
import { httpError } from "../utils/validate.js";
import { today, addDays, studyDays } from "../utils/dates.js";
import { buildSchedule } from "../utils/scheduler.js";

const sessionInclude = {
  topic: { select: { id: true, title: true, subject: { select: { id: true, title: true } } } },
};

async function findOwnedPlan(userId, planId, client = prisma) {
  const plan = await client.plan.findFirst({
    where: { id: planId, userId },
    include: {
      subjects: { include: { topics: { include: { studySessions: true } } } },
    },
  });
  if (!plan) throw httpError("Plan not found", 404);
  return plan;
}

const topicsOf = (plan) => plan.subjects.flatMap((s) => s.topics);

/**
 * Creates the schedule from today. With `replan`, unfinished sessions (missed and
 * upcoming) are dropped and redistributed. Completed sessions are always kept.
 */
export async function generateSchedule(userId, planId, { replan = false } = {}) {
  return prisma.$transaction(async (tx) => {
    await findOwnedPlan(userId, planId, tx);
    // Lock the plan so two requests at once can't create duplicate sessions.
    await tx.$queryRaw`SELECT id FROM "Plan" WHERE id = ${planId} FOR UPDATE`;
    const plan = await findOwnedPlan(userId, planId, tx);

    const topics = topicsOf(plan);
    if (topics.length === 0) throw httpError("Add at least one topic first", 400);

    const hasSessions = topics.some((t) => t.studySessions.length > 0);
    if (!replan && hasSessions) {
      throw httpError("Schedule already exists. Use replan instead", 409);
    }

    const start = today();
    const days = studyDays(start, plan.examDate);
    if (days.length === 0) throw httpError("No study days left before the exam", 400);

    const usedToday = topics
      .flatMap((t) => t.studySessions)
      .filter((s) => s.completed && s.scheduledAt.getTime() === start.getTime())
      .reduce((sum, s) => sum + s.duration, 0);

    const sessions = buildSchedule({
      topics: topics.map((t) => ({
        id: t.id,
        weaknessRating: t.weaknessRating,
        doneMinutes: t.studySessions.filter((s) => s.completed).reduce((sum, s) => sum + s.duration, 0),
      })),
      days,
      dailyMinutes: plan.dailyMinutes,
      usedToday,
    });

    await tx.studySession.deleteMany({
      where: { completed: false, topic: { subject: { planId } } },
    });
    await tx.studySession.createMany({ data: sessions });

    const scheduled = new Set(sessions.map((s) => s.topicId));
    return {
      sessionsCreated: sessions.length,
      // Topics with no time left for them (only possible if they've never been studied).
      unscheduledTopics: topics
        .filter((t) => !scheduled.has(t.id) && !t.studySessions.some((s) => s.completed))
        .map((t) => ({ id: t.id, title: t.title })),
    };
  }, { timeout: 20000 });
}

function parseDay(value, name) {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw httpError(`${name} must be a date as YYYY-MM-DD`, 400);
  }
  return date;
}

export async function getSessions(userId, planId, { from, to } = {}) {
  const plan = await prisma.plan.findFirst({ where: { id: planId, userId } });
  if (!plan) throw httpError("Plan not found", 404);

  const scheduledAt = {};
  if (from !== undefined) scheduledAt.gte = parseDay(from, "from");
  if (to !== undefined) scheduledAt.lte = parseDay(to, "to");

  return prisma.studySession.findMany({
    where: { topic: { subject: { planId } }, scheduledAt },
    include: sessionInclude,
    orderBy: [{ scheduledAt: "asc" }, { createdAt: "asc" }],
  });
}

export function getTodaySessions(userId, planId) {
  const day = today().toISOString().slice(0, 10);
  return getSessions(userId, planId, { from: day, to: day });
}

export async function setSessionCompleted(userId, sessionId, completed) {
  if (typeof completed !== "boolean") throw httpError("completed must be true or false", 400);

  const session = await prisma.studySession.findFirst({
    where: { id: sessionId, topic: { subject: { plan: { userId } } } },
  });
  if (!session) throw httpError("Session not found", 404);
  if (completed && session.scheduledAt > today()) {
    throw httpError("Can't complete a session scheduled for a future day", 400);
  }

  return prisma.studySession.update({
    where: { id: sessionId },
    data: {
      completed,
      completedAt: completed ? (session.completedAt ?? new Date()) : null,
    },
    include: sessionInclude,
  });
}

function summarise(sessions, day) {
  const sum = (list) => list.reduce((total, s) => total + s.duration, 0);
  const done = sessions.filter((s) => s.completed);
  const plannedMinutes = sum(sessions);
  const completedMinutes = sum(done);
  return {
    plannedMinutes,
    completedMinutes,
    missedMinutes: sum(sessions.filter((s) => !s.completed && s.scheduledAt < day)),
    percentComplete: plannedMinutes ? Math.round((completedMinutes / plannedMinutes) * 100) : 0,
  };
}

export async function getProgress(userId, planId) {
  const plan = await findOwnedPlan(userId, planId);
  const day = today();
  const weekStart = addDays(day, -6);
  const all = topicsOf(plan).flatMap((t) => t.studySessions);

  return {
    daysLeft: studyDays(day, plan.examDate).length,
    overall: summarise(all, day),
    // The last 7 days, including today.
    week: summarise(all.filter((s) => s.scheduledAt >= weekStart && s.scheduledAt <= day), day),
    subjects: plan.subjects.map((subject) => ({
      id: subject.id,
      title: subject.title,
      ...summarise(subject.topics.flatMap((t) => t.studySessions), day),
    })),
  };
}
