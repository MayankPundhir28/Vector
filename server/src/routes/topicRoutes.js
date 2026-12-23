import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import {
  getTopicById,
  updateTopic,
  deleteTopic,
} from "../controllers/topicController.js";

const router = Router();
router.use(authMiddleware);

router.get("/:id", getTopicById);
router.put("/:id", updateTopic);
router.delete("/:id", deleteTopic);

export default router;
