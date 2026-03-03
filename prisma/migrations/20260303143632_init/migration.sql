/*
  Warnings:

  - A unique constraint covering the columns `[deskId,bookingDate]` on the table `bookings` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "bookings_deskId_bookingDate_key";

-- CreateIndex
CREATE UNIQUE INDEX "bookings_deskId_bookingDate_key" ON "bookings"("deskId", "bookingDate") WHERE ("status" = 'ACTIVE');
