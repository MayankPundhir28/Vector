import prisma from "../config/prisma.js";
import { cleanTitle, parseRating } from "../utils/validate.js";
export async function createPlan(userId, planData) {
  const { title, examDate, subjects = [] } = planData;

  if (!title || !title.trim()) {
    const error = new Error("title is required");
    error.statusCode = 400;
    throw error;
  }

  const parsedExamDate = new Date(examDate);
  if (isNaN(parsedExamDate.getTime()) || parsedExamDate <= new Date()) {
    const error = new Error("examDate must be a valid future date");
    error.statusCode = 400;
    throw error;
  }

  if (!Array.isArray(subjects)) {
    const error = new Error("subjects must be an array");
    error.statusCode = 400;
    throw error;
  }

  const subjectsData = subjects.map((s) => ({
    title: cleanTitle(s.title, "subject title"),
    topics: {
      create: (s.topics ?? []).map((t) => ({
        title: cleanTitle(t.title, "topic title"),
        weaknessRating: parseRating(t.weaknessRating),
      })),
    },
  }));

  return prisma.plan.create({
    data: {
      userId,
      title: title.trim(),
      examDate: parsedExamDate,
      subjects: { create: subjectsData },
    },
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

function httpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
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

export async function updatePlan(userId, planId, planData) {
  await findOwnedPlan(userId, planId);

  const data = {};

  if (planData.title !== undefined) {
    if (!planData.title || !planData.title.trim()) {
      throw httpError("title cannot be empty", 400);
    }
    data.title = planData.title.trim();
  }

  if (planData.examDate !== undefined) {
    const parsed = new Date(planData.examDate);
    if (isNaN(parsed.getTime()) || parsed <= new Date()) {
      throw httpError("examDate must be a valid future date", 400);
    }
    data.examDate = parsed;
  }

  if (Object.keys(data).length === 0) {
    throw httpError("Nothing to update", 400);
  }

  return prisma.plan.update({ where: { id: planId }, data });
}

export async function deletePlan(userId, planId) {
  await findOwnedPlan(userId, planId);
  await prisma.plan.delete({ where: { id: planId } });
}
