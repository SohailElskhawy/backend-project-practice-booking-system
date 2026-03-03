import bcrypt from "bcryptjs";
import { RegisterDTO } from "../dtos/auth/registerDTO";
import { prisma } from "./prismaService";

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

    return newUser;
};