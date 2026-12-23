import { Router } from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { updateSession } from "../controllers/scheduleController.js";

const router = Router();
router.use(authMiddleware);

router.patch("/:id", updateSession);

export default router;
