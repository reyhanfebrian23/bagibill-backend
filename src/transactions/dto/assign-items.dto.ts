import { Type } from 'class-transformer';
import { IsArray, IsNumber, Min, ValidateNested } from 'class-validator';

export class AssignmentEntryDto {
  @IsNumber()
  transactionItemId: number;

  @IsNumber()
  userId: number;

  @IsNumber()
  @Min(0)
  amount: number;
}

export class AssignItemsDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AssignmentEntryDto)
  assignments: AssignmentEntryDto[];
}
