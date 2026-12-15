import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { FileSecurityService } from '../common/storage/file-security.service';
import { StorageService } from '../common/storage/storage.service';
import { ReportProcessingModule } from '../report-processing/report-processing.module';
import { AiAnalysisController } from './ai-analysis.controller';
import { AiAnalysisService } from './ai-analysis.service';
import { AI_PROVIDER_TOKEN } from './providers/ai-provider.interface';
import { GeminiProvider } from './providers/gemini.provider';
import { OpenAiProvider } from './providers/openai.provider';
import { AiAnalysis, AiAnalysisSchema } from './schemas/ai-analysis.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: AiAnalysis.name, schema: AiAnalysisSchema },
    ]),
    ReportProcessingModule,
  ],
  controllers: [AiAnalysisController],
  providers: [
    AiAnalysisService,
    GeminiProvider,
    OpenAiProvider,
    StorageService,
    FileSecurityService,
    {
      provide: AI_PROVIDER_TOKEN,
      inject: [ConfigService, GeminiProvider, OpenAiProvider],
      useFactory: (
        configService: ConfigService,
        geminiProvider: GeminiProvider,
        openAiProvider: OpenAiProvider,
      ) => {
        if (configService.get<string>('gemini.apiKey')) {
          return geminiProvider;
        }
        return openAiProvider;
      },
    },
  ],
  exports: [
    AiAnalysisService,
    AI_PROVIDER_TOKEN,
    GeminiProvider,
    OpenAiProvider,
    MongooseModule,
  ],
})
export class AiAnalysisModule {}
