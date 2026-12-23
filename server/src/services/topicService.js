import prisma from "../config/prisma.js";
import { httpError, cleanTitle, parseRating } from "../utils/validate.js";
import { findOwnedSubject } from "./subjectService.js";

async function findOwnedTopic(userId, topicId) {
  const topic = await prisma.topic.findFirst({
    where: { id: topicId, subject: { plan: { userId } } },
  });
  if (!topic) throw httpError("Topic not found", 404);
  return topic;
}

export async function getTopicsBySubject(userId, subjectId) {
  await findOwnedSubject(userId, subjectId);
  return prisma.topic.findMany({
    where: { subjectId },
    orderBy: { createdAt: "asc" },
  });
}

export async function createTopic(userId, subjectId, data) {
  await findOwnedSubject(userId, subjectId);
  return prisma.topic.create({
    data: {
      subjectId,
      title: cleanTitle(data.title),
      weaknessRating: parseRating(data.weaknessRating),
    },
  });
}

export async function getTopicById(userId, topicId) {
  return findOwnedTopic(userId, topicId);
}

export async function updateTopic(userId, topicId, data) {
  await findOwnedTopic(userId, topicId);

  const update = {};
  if (data.title !== undefined) update.title = cleanTitle(data.title);
  if (data.weaknessRating !== undefined) {
    update.weaknessRating = parseRating(data.weaknessRating);
  }
  if (Object.keys(update).length === 0) {
    throw httpError("Nothing to update", 400);
  }

  return prisma.topic.update({ where: { id: topicId }, data: update });
}

export async function deleteTopic(userId, topicId) {
  await findOwnedTopic(userId, topicId);
  await prisma.topic.delete({ where: { id: topicId } });
}
