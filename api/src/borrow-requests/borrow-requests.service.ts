import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 0.5;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: dto.bookIds } },
        select: { id: true },
      });

      if (books.length !== dto.bookIds.length) {
        throw new NotFoundException('One or more requested books could not be found.');
      }

      const createdRequests = [];
      for (const bookId of dto.bookIds) {
        createdRequests.push(await transaction.borrowRequest.create({
          data: { userId, bookId },
          include: { book: true },
        }));
      }
      return createdRequests;
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({ where: { id } });
      if (!request) {
        throw new NotFoundException(`Borrow request "${id}" was not found.`);
      }

      const allowedTransitions: Record<BorrowStatus, BorrowStatus[]> = {
        REQUESTED: [BorrowStatus.APPROVED, BorrowStatus.REJECTED],
        APPROVED: [BorrowStatus.BORROWED, BorrowStatus.REJECTED],
        BORROWED: [BorrowStatus.RETURNED],
        RETURNED: [],
        REJECTED: [],
      };

      if (!allowedTransitions[request.status].includes(dto.status)) {
        throw new BadRequestException(
          `Cannot change a borrow request from ${request.status} to ${dto.status}.`,
        );
      }

      const data: Prisma.BorrowRequestUpdateInput = { status: dto.status };

      if (dto.status === BorrowStatus.APPROVED) {
        const inventory = await transaction.book.updateMany({
          where: { id: request.bookId, copiesAvailable: { gt: 0 } },
          data: { copiesAvailable: { decrement: 1 } },
        });
        if (inventory.count === 0) {
          throw new ConflictException('No copies of this book are currently available.');
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);
        data.dueDate = dueDate;
      }

      if (dto.status === BorrowStatus.REJECTED && request.status === BorrowStatus.APPROVED) {
        await transaction.book.update({
          where: { id: request.bookId },
          data: { copiesAvailable: { increment: 1 } },
        });
      }

      if (dto.status === BorrowStatus.RETURNED) {
        if (!request.dueDate) {
          throw new BadRequestException('This borrow request has no due date.');
        }
        const returnedAt = new Date();
        data.returnedAt = returnedAt;
        data.fineAmount = calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY);
        await transaction.book.update({
          where: { id: request.bookId },
          data: { copiesAvailable: { increment: 1 } },
        });
      }

      const updated = await transaction.borrowRequest.updateMany({
        where: { id, status: request.status },
        data,
      });
      if (updated.count === 0) {
        throw new ConflictException('This borrow request was updated by another librarian.');
      }

      return transaction.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: {
          user: { select: { id: true, name: true, email: true } },
          book: true,
        },
      });
    });
  }
}
