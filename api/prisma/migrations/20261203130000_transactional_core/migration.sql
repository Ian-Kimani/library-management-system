-- Align columns used by the Prisma schema but omitted from the initial migration.
ALTER TABLE "User" ADD COLUMN "password" TEXT NOT NULL DEFAULT '';
ALTER TABLE "User" ALTER COLUMN "password" DROP DEFAULT;

ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;
UPDATE "Book" SET "totalCopies" = "copiesAvailable";

CREATE TYPE "BorrowStatus" AS ENUM ('REQUESTED', 'APPROVED', 'BORROWED', 'RETURNED', 'REJECTED');
CREATE TYPE "BookingStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'CANCELLED');

CREATE TABLE "BorrowRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookId" TEXT NOT NULL,
    "status" "BorrowStatus" NOT NULL DEFAULT 'REQUESTED',
    "dueDate" TIMESTAMP(3),
    "returnedAt" TIMESTAMP(3),
    "fineAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BorrowRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Space" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "capacity" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Space_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "spaceId" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Space_name_key" ON "Space"("name");
CREATE INDEX "BorrowRequest_userId_createdAt_idx" ON "BorrowRequest"("userId", "createdAt");
CREATE INDEX "BorrowRequest_bookId_idx" ON "BorrowRequest"("bookId");
CREATE INDEX "BorrowRequest_status_idx" ON "BorrowRequest"("status");
CREATE INDEX "Booking_spaceId_startAt_endAt_idx" ON "Booking"("spaceId", "startAt", "endAt");
CREATE INDEX "Booking_userId_startAt_idx" ON "Booking"("userId", "startAt");
CREATE INDEX "Booking_status_idx" ON "Booking"("status");

ALTER TABLE "BorrowRequest"
    ADD CONSTRAINT "BorrowRequest_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "BorrowRequest"
    ADD CONSTRAINT "BorrowRequest_bookId_fkey"
    FOREIGN KEY ("bookId") REFERENCES "Book"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Booking"
    ADD CONSTRAINT "Booking_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Booking"
    ADD CONSTRAINT "Booking_spaceId_fkey"
    FOREIGN KEY ("spaceId") REFERENCES "Space"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO "Space" ("id", "name", "description", "capacity", "updatedAt") VALUES
    ('00000000-0000-4000-8000-000000000001', 'Quiet Reading Room', 'Quiet individual reading and study space.', 12, CURRENT_TIMESTAMP),
    ('00000000-0000-4000-8000-000000000002', 'Study Room A', 'Small group study room.', 4, CURRENT_TIMESTAMP),
    ('00000000-0000-4000-8000-000000000003', 'Study Room B', 'Group study room with a whiteboard.', 6, CURRENT_TIMESTAMP),
    ('00000000-0000-4000-8000-000000000004', 'Community Table', 'Shared workspace for collaborative study.', 8, CURRENT_TIMESTAMP)
ON CONFLICT ("name") DO NOTHING;
