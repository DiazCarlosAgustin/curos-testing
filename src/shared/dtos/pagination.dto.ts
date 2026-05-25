import { Type } from 'class-transformer';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class PaginationDto {
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  @Min(1)
  page?: number;
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  @Min(1)
  limit?: number;
}
