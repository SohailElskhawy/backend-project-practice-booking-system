import { validateLogin, validateRegister } from "../middlewares/authMiddleware";
import express from "express";
import * as authController from "../controllers/authController";

const router = express.Router();

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/admin/login', validateLogin, authController.adminLogin);

export default router;

