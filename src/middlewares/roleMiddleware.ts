import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError";

export const requireRole = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            return next(new AppError("Unauthorized", 401));
        }

        if (!roles.includes(req.user.role)) {
            return next(new AppError("Forbidden – you do not have permission", 403));
        }

        next();
    };
};
