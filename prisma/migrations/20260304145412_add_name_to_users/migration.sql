/*
  Warnings:

  - A unique constraint covering the columns `[deskId,bookingDate]` on the table `bookings` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `name` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "bookings_deskId_bookingDate_key";

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "name" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "bookings_deskId_bookingDate_key" ON "bookings"("deskId", "bookingDate") WHERE ("status" = 'ACTIVE');
