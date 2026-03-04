import express from "express";
import * as deskController from "../controllers/deskController";
import { requireAuth } from "../middlewares/authMiddleware";
import { requireRole } from "../middlewares/roleMiddleware";
import { desksValidation, validateDateQuery } from "../middlewares/validationMiddleware";

const router = express.Router();

router.post("/", requireAuth, requireRole("ADMIN"), desksValidation, deskController.createDesk);
router.get("/availability", requireAuth, validateDateQuery, deskController.getAvailableDesks);


export default router;

