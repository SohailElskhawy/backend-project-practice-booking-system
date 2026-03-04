import bcrypt from "bcryptjs";
import { RegisterDTO } from "../dtos/auth/registerDTO";
import { prisma } from "./prismaService";
import { generateJWT } from "../utils/jwt";
import { LoginDTO } from "../dtos/auth/loginDTO";

const SALT_ROUNDS = 10;

type HttpError = Error & { statusCode?: number; code?: string };

export const register = async (userData: RegisterDTO) => {
    const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
    });

    if (existingUser) {
        const err: HttpError = new Error("User already exists");
        err.statusCode = 409;
        err.code = "USER_ALREADY_EXISTS";
        throw err;
    }

    const hashedPassword = await bcrypt.hash(userData.password, SALT_ROUNDS);

    const newUser = await prisma.user.create({
        data: {
            email: userData.email,
            passwordHash: hashedPassword,
            name: userData.name,
        },
    });

    const token = generateJWT(newUser.id);

    return {
        user: {
            id: newUser.id,
            email: newUser.email,
            name: newUser.name,
        },
        token,
    };
};

export const login = async (loginData: LoginDTO) => {
    const user = await prisma.user.findUnique({
        where: { email: loginData.email },
    });

    if (!user) {
        const err: HttpError = new Error("Invalid email or password");
        err.statusCode = 401;
        err.code = "INVALID_CREDENTIALS";
        throw err;
    }

    const isPasswordValid = await bcrypt.compare(loginData.password, user.passwordHash);

    if (!isPasswordValid) {
        const err: HttpError = new Error("Invalid email or password");
        err.statusCode = 401;
        err.code = "INVALID_CREDENTIALS";
        throw err;
    }

    const token = generateJWT(user.id);

    return {
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
        },
        token,
    };
}