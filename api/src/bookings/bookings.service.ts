import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { startAt: 'asc' },
    });
  }

  async create(userId: string, dto: CreateBookingDto) {
    const startAt = new Date(dto.startAt);
    const endAt = new Date(dto.endAt);
    if (startAt <= new Date() || endAt <= startAt) {
      throw new BadRequestException('Booking must start in the future and end after it starts.');
    }

    try {
      return await this.prisma.$transaction(async (transaction) => {
        const space = await transaction.space.findFirst({
          where: { id: dto.spaceId, isActive: true },
          select: { id: true },
        });
        if (!space) {
          throw new NotFoundException('The selected space is unavailable.');
        }

        const conflict = await transaction.booking.findFirst({
          where: {
            spaceId: dto.spaceId,
            status: { not: BookingStatus.CANCELLED },
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
          select: { id: true },
        });
        if (conflict) {
          throw new ConflictException('This space is already booked for the selected time.');
        }

        return transaction.booking.create({
          data: { userId, spaceId: dto.spaceId, startAt, endAt },
          include: { space: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2034') {
        throw new ConflictException('This space is already booked for the selected time.');
      }
      throw error;
    }
  }
}
