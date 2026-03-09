import bcrypt from "bcryptjs";
import { RegisterDTO } from "../dtos/auth/registerDTO";
import { prisma } from "./prismaService";
import { generateAccessToken } from "../utils/jwt";
import { LoginDTO } from "../dtos/auth/loginDTO";
import { AppError, ERROR_CODES } from "../utils/AppError";

const SALT_ROUNDS = 10;


export const register = async (userData: RegisterDTO) => {
    const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
    });

    if (existingUser) {
        throw new AppError("Email already exists", 400, ERROR_CODES.EMAIL_ALREADY_EXISTS);
    }

    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);

    const newUser = await prisma.user.create({
        data: {
            email: userData.email,
            passwordHash: hashedPassword,
            name: userData.name,
        },
    });

    const accessToken = generateAccessToken({
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
    });

    return {
        user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
        },
        accessToken,
    };
};

export const login = async (loginData: LoginDTO) => {
    const user = await prisma.user.findUnique({
        where: { email: loginData.email },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            passwordHash: true,
        },
    });

    if (!user) {
        throw new AppError("Invalid email or password", 401, ERROR_CODES.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(loginData.password, user.passwordHash);

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401, ERROR_CODES.INVALID_CREDENTIALS);
    }

    const accessToken = generateAccessToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    });

    return {
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
        },
        accessToken,
    };
};

export const adminLogin = async (loginData: LoginDTO) => {
    const user = await prisma.user.findUnique({
        where: { email: loginData.email },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            passwordHash: true,
        },
    });

    if (!user || user.role !== "ADMIN") {
        throw new AppError("Invalid email or password", 401, ERROR_CODES.INVALID_CREDENTIALS);
    }

    const isPasswordValid = await bcrypt.compare(loginData.password, user.passwordHash);

    if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401, ERROR_CODES.INVALID_CREDENTIALS);
    }

    const accessToken = generateAccessToken({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
    });

    return {
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
        },
        accessToken,
    };
}