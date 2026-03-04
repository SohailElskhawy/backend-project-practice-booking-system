import { LoginDTO } from "../dtos/auth/loginDTO";
import { RegisterDTO } from "../dtos/auth/registerDTO";
import * as authService from "../services/authService";
import { Request, Response, NextFunction } from "express";

// Cookie options for secure HTTPS (adjust for development if needed)
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/"
};

export const register = async (
    req: Request<{}, {}, RegisterDTO>,
    res: Response,
    next: NextFunction
) => {
    try {
        const userData = req.body;
        const result = await authService.register(userData);

        // Set HTTP-only cookies
        res.cookie("accessToken", result.accessToken, { 
            ...cookieOptions, 
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie("refreshToken", result.refreshToken, { 
            ...cookieOptions, 
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(201).json({ 
            message: "User registered successfully", 
            user: result.user,
            isAuthenticated: true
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

        // Set HTTP-only cookies
        res.cookie("accessToken", result.accessToken, { 
            ...cookieOptions, 
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie("refreshToken", result.refreshToken, { 
            ...cookieOptions, 
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        res.status(200).json({ 
            message: "Login successful", 
            user: result.user,
            isAuthenticated: true
        });
    }
    catch (error) {
        return next(error);
    }
};