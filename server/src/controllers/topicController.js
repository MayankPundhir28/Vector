import {
  getTopicsBySubject,
  createTopic as createTopicService,
  getTopicById as getTopicByIdService,
  updateTopic as updateTopicService,
  deleteTopic as deleteTopicService,
} from "../services/topicService.js";

export const getTopics = async (req, res, next) => {
  try {
    const topics = await getTopicsBySubject(req.userId, req.params.subjectId);
    res.status(200).json({ message: "Topics fetched successfully", topics });
  } catch (error) {
    next(error);
  }
};

export const createTopic = async (req, res, next) => {
  try {
    const topic = await createTopicService(
      req.userId,
      req.params.subjectId,
      req.body ?? {},
    );
    res.status(201).json({ message: "Topic created successfully", topic });
  } catch (error) {
    next(error);
  }
};

export const getTopicById = async (req, res, next) => {
  try {
    const topic = await getTopicByIdService(req.userId, req.params.id);
    res.status(200).json({ message: "Topic fetched successfully", topic });
  } catch (error) {
    next(error);
  }
};

export const updateTopic = async (req, res, next) => {
  try {
    const topic = await updateTopicService(
      req.userId,
      req.params.id,
      req.body ?? {},
    );
    res.status(200).json({ message: "Topic updated successfully", topic });
  } catch (error) {
    next(error);
  }
};

export const deleteTopic = async (req, res, next) => {
  try {
    await deleteTopicService(req.userId, req.params.id);
    res.status(200).json({ message: "Topic deleted successfully" });
  } catch (error) {
    next(error);
  }
};
