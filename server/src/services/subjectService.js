import prisma from "../config/prisma.js";
import { httpError, cleanTitle } from "../utils/validate.js";

async function assertPlanOwned(userId, planId) {
  const plan = await prisma.plan.findFirst({ where: { id: planId, userId } });
  if (!plan) throw httpError("Plan not found", 404);
}

async function findOwnedSubject(userId, subjectId) {
  const subject = await prisma.subject.findFirst({
    where: { id: subjectId, plan: { userId } },
  });
  if (!subject) throw httpError("Subject not found", 404);
  return subject;
}

export async function getSubjectsByPlan(userId, planId) {
  await assertPlanOwned(userId, planId);
  return prisma.subject.findMany({
    where: { planId },
    include: { topics: true },
    orderBy: { createdAt: "asc" },
  });
}

export async function createSubject(userId, planId, data) {
  await assertPlanOwned(userId, planId);
  const title = cleanTitle(data.title);
  return prisma.subject.create({ data: { title, planId } });
}

export async function updateSubject(userId, subjectId, data) {
  await findOwnedSubject(userId, subjectId);
  const title = cleanTitle(data.title);
  return prisma.subject.update({ where: { id: subjectId }, data: { title } });
}

export async function deleteSubject(userId, subjectId) {
  await findOwnedSubject(userId, subjectId);
  await prisma.subject.delete({ where: { id: subjectId } });
}

export { findOwnedSubject };
