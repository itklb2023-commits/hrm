import { PartialType } from '@nestjs/swagger';
import { CreateEmployeeDto } from './create-employee.dto';
import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {
  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE', 'RESIGNED'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE', 'RESIGNED'])
  status?: string;
}
