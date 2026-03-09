import { LoginDTO } from "../dtos/auth/loginDTO";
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
        const result = await authService.register(userData);

        res.status(201).json({ 
            message: "User registered successfully", 
            user: result.user,
            accessToken: result.accessToken,
        });
    } catch (error) {
        return next(error);
    }
};

export const login = async (
    req: Request<{}, {}, LoginDTO>,
    res: Response,
    next: NextFunction
) => {
    try {
        const loginData = req.body;
        const result = await authService.login(loginData);

        res.status(200).json({ 
            message: "Login successful", 
            user: result.user,
            accessToken: result.accessToken,
        });
    }
    catch (error) {
        return next(error);
    }
};

export const adminLogin = async (
    req: Request<{}, {}, LoginDTO>,
    res: Response,
    next: NextFunction
) => {
    try {
        const loginData = req.body;
        const result = await authService.adminLogin(loginData);
        res.status(200).json({ 
            message: "Admin login successful", 
            user: result.user,
            accessToken: result.accessToken,
        });
    }
    catch (error) {
        return next(error);
    }
};
