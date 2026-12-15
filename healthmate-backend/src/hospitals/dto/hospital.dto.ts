import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateHospitalDto {
  @ApiProperty({ example: 'HealthMate Multispeciality Hospital' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  name!: string;

  @ApiProperty({ example: 'REG-GJ-2026-001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  registrationNumber!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;
}

export class CreateDepartmentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  hospitalId!: string;

  @ApiProperty({ example: 'Pathology & Diagnostics' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'PATH' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  code!: string;
}
