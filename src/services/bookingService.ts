import { BookingDTO } from "../dtos/booking/BookingDTO";
import { AppError } from "../utils/AppError";
import { prisma } from "./prismaService";
import { Prisma } from "@prisma/client";


export const createBooking = async (bookingData: BookingDTO, userId: string) => {
    const desk = await prisma.desk.findUnique({
        where: { id: bookingData.deskId },
        select: { id: true, isActive: true },
    });

    if (!desk) throw new AppError("Desk not found", 404);
    if (!desk.isActive) throw new AppError("Desk is inactive", 400);

    const existingBooking = await prisma.booking.findFirst({
        where: {
            deskId: bookingData.deskId,
            bookingDate: new Date(bookingData.date),
            status: "ACTIVE"
        }
    });

    if (existingBooking) {
        throw new AppError("Desk is already booked for the selected date", 409);
    }

    try {
        return await prisma.booking.create({
            data: {
                deskId: bookingData.deskId,
                bookingDate: new Date(bookingData.date),
                userId: userId,
                status: "ACTIVE"
            }
        });
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
            throw new AppError("Desk is already booked for the selected date", 409);
        }
        throw error;
    }
}

export const getUserBookings = async (userId: string) => {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    return prisma.booking.findMany({
        where: {
            userId,
            status: "ACTIVE",
            bookingDate: { gte: today },
        },
        include: { desk: true },
        orderBy: { bookingDate: "asc" },
    });
}

export const cancelBooking = async (bookingId: string, userId: string) => {
    const booking = await prisma.booking.findUnique({
        where: { id: bookingId }
    });

    if (!booking) {
        throw new AppError("Booking not found", 404);
    }

    if (booking.userId !== userId) {
        throw new AppError("Unauthorized to cancel this booking", 403);
    }

    await prisma.booking.update({
        where: { id: bookingId },
        data: { status: "CANCELLED" }
    });
}