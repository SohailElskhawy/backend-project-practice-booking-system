import * as BookingService from '../services/bookingService';
import { BookingDTO } from '../dtos/booking/BookingDTO';
import { Request, Response, NextFunction } from 'express';

export const createBooking = async (req: Request<{}, {}, BookingDTO>, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        const booking = await BookingService.createBooking(req.body, userId);
        res.status(201).json(booking);
    } catch (error) {
        next(error);
    }
}

export const getUserBookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        const bookings = await BookingService.getUserBookings(userId);
        res.status(200).json(bookings);
    } catch (error) {
        next(error);
    }
}

export const cancelBooking = async (req: Request<{ id: string }>, res: Response, next: NextFunction) => {
    try {
        const userId = req.user!.id;
        await BookingService.cancelBooking(req.params.id, userId);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
}