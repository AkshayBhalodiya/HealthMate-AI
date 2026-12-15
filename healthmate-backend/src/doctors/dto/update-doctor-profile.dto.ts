import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateDoctorProfileDto {
  @ApiProperty({ example: 'Internal Medicine' })
  @IsString()
  @MaxLength(120)
  specialization!: string;

  @ApiProperty({ example: 'MCI-2026-99887' })
  @IsString()
  @MaxLength(80)
  licenseNumber!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  qualifications?: string[];
}
