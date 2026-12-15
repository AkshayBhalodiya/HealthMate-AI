import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiReportAnalysisPayload } from '@healthmate/shared';
import OpenAI from 'openai';
import {
  buildReportAnalysisSystemPrompt,
  buildReportAnalysisUserPrompt,
} from '../prompts/report-analysis.prompt';
import { validateAndSanitizeAiAnalysis } from '../validators/ai-analysis.validator';
import {
  AiProvider,
  AnalyzeReportRequest,
  ChatCompletionRequest,
} from './ai-provider.interface';

@Injectable()
export class OpenAiProvider implements AiProvider {
  private readonly client: OpenAI | null;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('openai.apiKey');
    this.model = this.configService.get<string>('openai.model') || 'gpt-4o-mini';
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  getModelName(): string {
    return this.model;
  }

  async analyzeReport(
    request: AnalyzeReportRequest,
  ): Promise<AiReportAnalysisPayload> {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY is not configured. Add it to your environment variables to enable AI medical report analysis.',
      );
    }

    let rawContent: string | null | undefined;
    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        temperature: 0.2,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: buildReportAnalysisSystemPrompt(request.language),
          },
          {
            role: 'user',
            content: buildReportAnalysisUserPrompt(request),
          },
        ],
      });
      rawContent = completion.choices[0]?.message?.content;
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      if (status === 429 || status === 401) {
        throw new ServiceUnavailableException(
          `OpenAI API unavailable (${status}): ${msg}`,
        );
      }
      throw new BadGatewayException(`OpenAI API request failed: ${msg}`);
    }

    if (!rawContent) {
      throw new BadGatewayException('AI provider returned an empty response');
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawContent);
    } catch {
      throw new BadGatewayException('AI provider returned invalid JSON');
    }

    return validateAndSanitizeAiAnalysis(parsedJson);
  }

  async chat(request: ChatCompletionRequest): Promise<string> {
    if (!this.client) {
      throw new ServiceUnavailableException(
        'OPENAI_API_KEY is not configured. Add it to your environment variables to enable the AI Health Assistant.',
      );
    }

    let content: string | undefined;
    try {
      const completion = await this.client.chat.completions.create({
        model: this.model,
        temperature: 0.3,
        messages: [
          { role: 'system', content: request.systemPrompt },
          ...request.messages,
        ],
      });
      content = completion.choices[0]?.message?.content?.trim();
    } catch (err: unknown) {
      const status = (err as { status?: number })?.status;
      const msg = err instanceof Error ? err.message : String(err);
      if (status === 429 || status === 401) {
        throw new ServiceUnavailableException(
          `OpenAI API unavailable (${status}): ${msg}`,
        );
      }
      throw new BadGatewayException(`OpenAI API request failed: ${msg}`);
    }

    if (!content) {
      throw new BadGatewayException('AI assistant returned an empty response');
    }
    return content;
  }
}
