import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const desksValidation = (req: Request, res: Response, next: NextFunction) => {
    const { label, type } = req.body ?? {};
    
    const normalizedLabel = typeof label === "string" ? label.trim() : "";

    if (!normalizedLabel) {
        return next(new AppError("Label is required and must be a string", 400));
    }

    if (normalizedLabel.length < 2 || normalizedLabel.length > 100) {
        return next(new AppError("Label must be between 2 and 100 characters", 400));
    }

    const validTypes = ["STANDARD", "STANDING", "QUIET_ZONE"];
    if (!type || typeof type !== "string" || !validTypes.includes(type)) {
        return next(new AppError(`Type is required and must be one of: ${validTypes.join(", ")}`, 400));
    }

    req.body.label = normalizedLabel;

    next();
}

export const validateDateQuery = (req: Request, res: Response, next: NextFunction) => {
    const { date } = req.query;

    const isValidDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d).getTime());

    if (!date || typeof date !== "string" || !isValidDate(date)) {
        return next(new AppError("Date query parameter is required and must be a valid date in YYYY-MM-DD format", 400));
    }

    next();
}

export const bookingValidation = (req: Request, res: Response, next: NextFunction) => {
    const { deskId, date } = req.body;

    if (!deskId || typeof deskId !== "string") {
        return next(new AppError("deskId is required and must be a string", 400));
    }

    if (!date || typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return next(new AppError("date is required and must be a valid date in YYYY-MM-DD format", 400));
    }

    next();
}