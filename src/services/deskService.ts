import { prisma } from "./prismaService";
import { AppError, ERROR_CODES } from "../utils/AppError";
import { DeskDTO } from "../dtos/desk/DeskDTO";

export const createDesk = async (deskDTO:DeskDTO) => {
    const existingDesk = await prisma.desk.findFirst({
        where: {
            label: deskDTO.label,
        },
    });

    if (existingDesk) {
        throw new AppError("A desk with this label already exists", 400, ERROR_CODES.DESK_ALREADY_EXISTS);
    }

    const newDesk = await prisma.desk.create({
        data: {
            label: deskDTO.label,
            type: deskDTO.type,
        },
    });

    return newDesk;
};

export const getAvailableDesks = async (date: string) => {
    const bookingDate = new Date(`${date}T00:00:00.000Z`);

    const availableDesks = await prisma.desk.findMany({
        where: {
            isActive: true,
            bookings: {
                none: {
                    bookingDate,
                    status: "ACTIVE",
                },
            },
        },
    });

    return availableDesks;
};