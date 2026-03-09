import express from "express";
import * as bookingController from "../controllers/bookingController";
import { bookingValidation } from "../middlewares/validationMiddleware";
import { requireAuth } from "../middlewares/authMiddleware";

const router = express.Router();

router.post('/', requireAuth, bookingValidation, bookingController.createBooking);
router.get('/me', requireAuth, bookingController.getUserBookings);
router.patch('/:id/cancel', requireAuth, bookingController.cancelBooking);

export default router;