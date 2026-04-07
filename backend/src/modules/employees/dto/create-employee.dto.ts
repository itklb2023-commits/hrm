import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsDateString,
  IsEmail,
  IsNumber,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'NV006' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  employeeCode: string;

  @ApiProperty({ example: 'Nguyễn Văn F' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @ApiPropertyOptional({ enum: ['Male', 'Female', 'Other'] })
  @IsOptional()
  @IsEnum(['Male', 'Female', 'Other'])
  gender?: string;

  @ApiPropertyOptional({ example: '1995-06-15' })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiPropertyOptional({ example: '0123456789' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  idCardNumber?: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'f.nguyen@company.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(255)
  address?: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  departmentId: number;

  @ApiProperty({ example: 5 })
  @IsNumber()
  positionId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsNumber()
  shiftId?: number;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  hireDate: string;

  @ApiPropertyOptional({
    enum: ['Chính thức', 'Thử việc', 'Part-time', 'Thời vụ'],
    default: 'Chính thức',
  })
  @IsOptional()
  @IsEnum(['Chính thức', 'Thử việc', 'Part-time', 'Thời vụ'])
  contractType?: string;

  @ApiPropertyOptional({ example: '006' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  zktecoPin?: string;
}
