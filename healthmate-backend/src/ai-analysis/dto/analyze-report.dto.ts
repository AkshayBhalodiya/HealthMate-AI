import { ApiPropertyOptional } from '@nestjs/swagger';
import { SupportedLanguage } from '@healthmate/shared';
import { IsEnum, IsOptional } from 'class-validator';

export class AnalyzeReportDto {
  @ApiPropertyOptional({
    enum: SupportedLanguage,
    default: SupportedLanguage.EN,
  })
  @IsOptional()
  @IsEnum(SupportedLanguage)
  language?: SupportedLanguage;
}
