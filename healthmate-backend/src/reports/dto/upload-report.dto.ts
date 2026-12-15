import { ApiPropertyOptional } from '@nestjs/swagger';
import { ReportType } from '@healthmate/shared';
import { IsDateString, IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

export class UploadReportDto {
  @ApiPropertyOptional({ enum: ReportType })
  @IsOptional()
  @IsEnum(ReportType)
  reportType?: ReportType;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @IsDateString()
  reportDate?: string;

  @ApiPropertyOptional({ example: 'Apollo Diagnostics' })
  @IsOptional()
  @IsString()
  @MaxLength(150)
  labName?: string;
}
