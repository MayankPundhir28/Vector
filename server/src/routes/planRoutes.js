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

const router = Router();
router.use(authMiddleware);

router.get("/", getAllPlans);
router.post("/", createPlan);
router.get("/:id", getPlanById);
router.put("/:id", updatePlan);
router.delete("/:id", deletePlan);
router.get("/:planId/subjects", getSubjects);
router.post("/:planId/subjects", createSubject);

export default router;
