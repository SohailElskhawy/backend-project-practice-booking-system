import { validateRegister } from "../middlewares/authMiddleware";
import express from "express";
import * as authController from "../controllers/authController";

const router = express.Router();

router.post('/register', validateRegister, authController.register);

export default router;

