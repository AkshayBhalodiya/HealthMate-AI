import {
  BadGatewayException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AiReportAnalysisPayload } from '@healthmate/shared';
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

interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

interface GeminiCandidateResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

@Injectable()
export class GeminiProvider implements AiProvider {
  private readonly apiKey: string;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('gemini.apiKey') || '';
    this.model =
      this.configService.get<string>('gemini.model') || 'gemini-3.5-flash-lite';
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey);
  }

  getModelName(): string {
    return this.model;
  }

  async analyzeReport(
    request: AnalyzeReportRequest,
  ): Promise<AiReportAnalysisPayload> {
    const parts: GeminiPart[] = [
      { text: buildReportAnalysisUserPrompt(request) },
    ];

    if (request.fileBuffer && request.mimeType) {
      parts.push({
        inlineData: {
          mimeType: request.mimeType,
          data: request.fileBuffer.toString('base64'),
        },
      });
    }

    const text = await this.callGemini({
      systemPrompt: buildReportAnalysisSystemPrompt(request.language),
      contents: [
        {
          role: 'user',
          parts,
        },
      ],
      jsonMode: true,
      temperature: 0.2,
    });

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(text);
    } catch {
      throw new BadGatewayException('Gemini provider returned invalid JSON');
    }

    return validateAndSanitizeAiAnalysis(parsedJson);
  }

  async chat(request: ChatCompletionRequest): Promise<string> {
    const contents = request.messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    return this.callGemini({
      systemPrompt: request.systemPrompt,
      contents,
      jsonMode: false,
      temperature: 0.3,
    });
  }

  private async callGemini(params: {
    systemPrompt: string;
    contents: Array<{ role: string; parts: GeminiPart[] }>;
    jsonMode: boolean;
    temperature: number;
  }): Promise<string> {
    if (!this.apiKey) {
      throw new ServiceUnavailableException(
        'GEMINI_API_KEY is not configured. Add it to your environment variables.',
      );
    }

    const modelsToTry = Array.from(
      new Set([
        this.model,
        'gemini-3.5-flash',
        'gemini-3-flash',
        'gemini-3.5-pro',
      ]),
    );

    const body = JSON.stringify({
      systemInstruction: {
        parts: [{ text: params.systemPrompt }],
      },
      contents: params.contents,
      generationConfig: {
        temperature: params.temperature,
        ...(params.jsonMode
          ? { responseMimeType: 'application/json' }
          : {}),
      },
    });

    let resp!: Response;
    let data: GeminiCandidateResponse = {};

    for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
      const candidateModel = modelsToTry[mIdx];
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(candidateModel)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          resp = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
          });
        } catch (err: unknown) {
          throw new BadGatewayException(
            `Gemini API request failed: ${err instanceof Error ? err.message : String(err)}`,
          );
        }

        data = (await resp.json()) as GeminiCandidateResponse;
        if (resp.ok) {
          break;
        }
        if (resp.status === 404) {
          break;
        }
        if (resp.status !== 503 && resp.status !== 429) {
          break;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      if (
        resp.ok ||
        (resp.status !== 503 && resp.status !== 429 && resp.status !== 404)
      ) {
        break;
      }
    }

    if (!resp.ok) {
      const msg = data?.error?.message || `HTTP ${resp.status}`;
      if (resp.status === 429 || resp.status === 401 || resp.status === 403) {
        throw new ServiceUnavailableException(
          `Gemini API unavailable (${resp.status}): ${msg}`,
        );
      }
      throw new BadGatewayException(`Gemini API error (${resp.status}): ${msg}`);
    }

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) {
      throw new BadGatewayException('Gemini provider returned an empty response');
    }
    return text;
  }
}
