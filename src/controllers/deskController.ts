import { NextFunction, Request, Response } from "express";
import * as deskService from "../services/deskService";
import { DeskDTO } from "../dtos/desk/DeskDTO";
import { AppError } from "../utils/AppError";


export const createDesk = async (
    req: Request<{}, {}, DeskDTO>,
    res: Response,
    next: NextFunction
) => {
    try {
        const deskData = req.body;
        const newDesk = await deskService.createDesk(deskData);
        res.status(201).json({ message: "Desk created successfully", desk: newDesk });
    } catch (error) {
        return next(error);
    }
}

// get available desks for a given date

export const getAvailableDesks = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const { date } = req.query as { date: string };
        const availableDesks = await deskService.getAvailableDesks(date);
        res.status(200).json({ date, availableDesks });
    } catch (error) {
        return next(error);
    }
}