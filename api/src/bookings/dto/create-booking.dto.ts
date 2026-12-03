import { IsDateString, IsUUID } from 'class-validator';

export class CreateBookingDto {
  @IsUUID('4')
  spaceId: string;

  @IsDateString()
  startAt: string;

  @IsDateString()
  endAt: string;
}
