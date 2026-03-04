import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("Unauthorized – no token provided", 401);
        }

        const token = authHeader.split(" ")[1];
        const payload = verifyAccessToken(token);

        req.user = payload;
        next();
    } catch {
        next(new AppError("Unauthorized – invalid or expired token", 401));
    }
};

export const validateRegister = (req: Request, res: Response, next: NextFunction) => {
    const { email, password, name } = req.body ?? {};

    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedName) {
        return res.status(400).json({ message: "Name is required" });
    }

    if (normalizedName.length < 2 || normalizedName.length > 100) {
        return res.status(400).json({ message: "Name must be between 2 and 100 characters" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({ message: "Invalid email" });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    // Optional stronger rule: upper + lower + digit + special
    const strongPasswordRegex =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;
    if (!strongPasswordRegex.test(password)) {
        return res.status(400).json({
            message:
                "Password must include uppercase, lowercase, number, and special character",
        });
    }

    // write back sanitized values
    req.body.name = normalizedName;
    req.body.email = normalizedEmail;

    return next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
    const { email, password } = req.body ?? {};

    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({ message: "Invalid email" });
    }

    if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
    }

    // write back sanitized values
    req.body.email = normalizedEmail;

    return next();
};