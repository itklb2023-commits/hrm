import { IsOptional, IsString, IsNumber, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class QueryEmployeeDto {
  @ApiPropertyOptional({ description: 'Tìm theo tên hoặc mã NV' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Lọc theo phòng ban' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  departmentId?: number;

  @ApiPropertyOptional({ description: 'Lọc theo chức vụ' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  positionId?: number;

  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE', 'RESIGNED'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE', 'RESIGNED'])
  status?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;
}
