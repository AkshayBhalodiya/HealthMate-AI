import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { ShareRecipientType } from '../schemas/share.schema';

export class CreateShareDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  reportId!: string;

  @ApiProperty({ enum: ShareRecipientType })
  @IsEnum(ShareRecipientType)
  recipientType!: ShareRecipientType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  recipientEmail?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  canDownload?: boolean;

  @ApiPropertyOptional({ default: 72, minimum: 1, maximum: 720 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(720)
  expiresInHours?: number;

  @ApiPropertyOptional({ minLength: 4 })
  @IsOptional()
  @IsString()
  @MinLength(4)
  password?: string;
}

export class AccessShareDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  password?: string;
}
