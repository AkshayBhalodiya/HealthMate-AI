import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SupportedLanguage } from '@healthmate/shared';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SendChatMessageDto {
  @ApiProperty({ example: 'Explain my latest hemoglobin result in simple terms.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conversationId?: string;

  @ApiPropertyOptional({
    enum: SupportedLanguage,
    default: SupportedLanguage.EN,
  })
  @IsOptional()
  @IsEnum(SupportedLanguage)
  language?: SupportedLanguage;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  authorizedReportIds?: string[];
}
