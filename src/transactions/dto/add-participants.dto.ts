import { IsArray, IsNumber } from 'class-validator';

export class AddParticipantsDto {
  @IsArray()
  @IsNumber({}, { each: true })
  userIds: number[];
}
