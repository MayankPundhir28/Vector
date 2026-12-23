import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  updateSubject,
  deleteSubject,
} from "../controllers/subjectController.js";
import { getTopics, createTopic } from "../controllers/topicController.js";

const router = Router();
router.use(authMiddleware);

router.put("/:id", updateSubject);
router.delete("/:id", deleteSubject);
router.get("/:subjectId/topics", getTopics);
router.post("/:subjectId/topics", createTopic);

export default router;
