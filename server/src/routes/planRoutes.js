import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getAllPlans,
  createPlan,
  getPlanById,
  updatePlan,
  deletePlan,
} from "../controllers/planController.js";

import {
  getSubjects,
  createSubject,
} from "../controllers/subjectController.js";

import {
  createSchedule,
  replan,
  getSessions,
  getTodaySessions,
  getProgress,
} from "../controllers/scheduleController.js";

const router = Router();
router.use(authMiddleware);

router.get("/", getAllPlans);
router.post("/", createPlan);
router.get("/:id", getPlanById);
router.put("/:id", updatePlan);
router.delete("/:id", deletePlan);
router.get("/:planId/subjects", getSubjects);
router.post("/:planId/subjects", createSubject);

router.post("/:id/schedule", createSchedule);
router.post("/:id/replan", replan);
router.get("/:id/sessions", getSessions);
router.get("/:id/sessions/today", getTodaySessions);
router.get("/:id/progress", getProgress);

export default router;
