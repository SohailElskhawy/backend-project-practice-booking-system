import jwt from "jsonwebtoken";
import type { JwtPayload, Secret } from "jsonwebtoken";

export interface JWTUserPayload {
    id: string;
    email: string;
    name: string;
    role: string;
}

const JWT_SECRET = process.env.JWT_SECRET;

function getJwtSecret(): Secret {
    if (!JWT_SECRET) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }

    return JWT_SECRET;
}

// Access token - short lived (15 minutes)
export function generateAccessToken(userCredentials: JWTUserPayload): string {
    return jwt.sign(userCredentials, getJwtSecret(), { expiresIn: "15m" });
}

// Refresh token - long lived (7 days)
export function generateRefreshToken(userId: string): string {
    return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: "7d" });
}

// Verify tokens
export function verifyAccessToken(token: string): JWTUserPayload {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded !== "object" || decoded === null) {
        throw new Error("Invalid access token payload");
    }

    const payload = decoded as JwtPayload;

    if (
        typeof payload.id !== "string" ||
        typeof payload.email !== "string" ||
        typeof payload.name !== "string" ||
        typeof payload.role !== "string"
    ) {
        throw new Error("Invalid access token payload");
    }

    return {
        id: payload.id,
        email: payload.email,
        name: payload.name,
        role: payload.role,
    };
}

export function verifyRefreshToken(token: string): { id: string } {
    const decoded = jwt.verify(token, getJwtSecret());

    if (typeof decoded !== "object" || decoded === null) {
        throw new Error("Invalid refresh token payload");
    }

    const payload = decoded as JwtPayload;

    if (typeof payload.id !== "string") {
        throw new Error("Invalid refresh token payload");
    }

    return { id: payload.id };
}