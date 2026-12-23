import * as schedule from "../services/scheduleService.js";

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (error) {
    next(error);
  }
};

export const createSchedule = handle(async (req, res) => {
  const result = await schedule.generateSchedule(req.userId, req.params.id);
  res.status(201).json({ message: "Schedule created", ...result });
});

export const replan = handle(async (req, res) => {
  const result = await schedule.generateSchedule(req.userId, req.params.id, { replan: true });
  res.status(200).json({ message: "Schedule replanned", ...result });
});

export const getSessions = handle(async (req, res) => {
  const sessions = await schedule.getSessions(req.userId, req.params.id, req.query);
  res.status(200).json({ sessions });
});

export const getTodaySessions = handle(async (req, res) => {
  const sessions = await schedule.getTodaySessions(req.userId, req.params.id);
  res.status(200).json({ sessions });
});

export const updateSession = handle(async (req, res) => {
  const session = await schedule.setSessionCompleted(req.userId, req.params.id, req.body?.completed);
  res.status(200).json({ session });
});

export const getProgress = handle(async (req, res) => {
  const progress = await schedule.getProgress(req.userId, req.params.id);
  res.status(200).json({ progress });
});
