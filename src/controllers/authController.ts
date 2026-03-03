import { RegisterDTO } from "../dtos/auth/registerDTO";
import * as authService from "../services/authService";
import { Request, Response, NextFunction } from "express";

export const register = async (
    req: Request<{}, {}, RegisterDTO>,
    res: Response,
    next: NextFunction
) => {
    try {
        const userData = req.body;
        const newUser = await authService.register(userData);

        const { passwordHash, ...safeUser } = newUser;

        res.status(201).json({ 
            message: "User registered successfully", 
            user: safeUser 
        });
    } catch (error) {
        return next(error);
    }
};