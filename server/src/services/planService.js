import prisma from "../config/prisma.js";
import {
  httpError,
  cleanTitle,
  parseRating,
  parseExamDate,
  parseDailyMinutes,
  parseGoal,
  parseList,
} from "../utils/validate.js";

export async function createPlan(userId, planData = {}) {
  const { title, examDate, goal, dailyMinutes, subjects } = planData;

  const data = {
    userId,
    title: cleanTitle(title),
    examDate: parseExamDate(examDate),
    subjects: {
      create: parseList(subjects, "subjects").map((s) => ({
        title: cleanTitle(s.title, "subject title"),
        topics: {
          create: parseList(s.topics, "topics").map((t) => ({
            title: cleanTitle(t.title, "topic title"),
            weaknessRating: parseRating(t.weaknessRating),
          })),
        },
      })),
    },
  };
  if (goal !== undefined) data.goal = parseGoal(goal);
  if (dailyMinutes !== undefined) data.dailyMinutes = parseDailyMinutes(dailyMinutes);

  return prisma.plan.create({
    data,
    include: { subjects: { include: { topics: true } } },
  });
}

export async function getPlansByUser(userId) {
  const plans = await prisma.plan.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });

  return plans;
}

async function findOwnedPlan(userId, planId) {
  const plan = await prisma.plan.findFirst({ where: { id: planId, userId } });
  if (!plan) throw httpError("Plan not found", 404);
  return plan;
}

export async function getPlanById(userId, planId) {
  const plan = await prisma.plan.findFirst({
    where: { id: planId, userId },
    include: { subjects: { include: { topics: true } } },
  });
  if (!plan) throw httpError("Plan not found", 404);
  return plan;
}

export async function updatePlan(userId, planId, planData = {}) {
  await findOwnedPlan(userId, planId);

  const data = {};
  if (planData.title !== undefined) data.title = cleanTitle(planData.title);
  if (planData.examDate !== undefined) data.examDate = parseExamDate(planData.examDate);
  if (planData.goal !== undefined) data.goal = parseGoal(planData.goal);
  if (planData.dailyMinutes !== undefined) data.dailyMinutes = parseDailyMinutes(planData.dailyMinutes);

  if (Object.keys(data).length === 0) {
    throw httpError("Nothing to update", 400);
  }

  return prisma.plan.update({ where: { id: planId }, data });
}

export async function deletePlan(userId, planId) {
  await findOwnedPlan(userId, planId);
  await prisma.plan.delete({ where: { id: planId } });
}
