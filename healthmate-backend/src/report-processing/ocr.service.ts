import { Injectable, Logger } from '@nestjs/common';
import { createWorker } from 'tesseract.js';

export interface OcrExtractionResult {
  text: string;
  confidence: number; // 0 to 1
}

@Injectable()
export class OcrService {
  private readonly logger = new Logger(OcrService.name);

  async extractTextFromImage(buffer: Buffer): Promise<OcrExtractionResult> {
    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
    try {
      worker = await createWorker('eng');
      const result = await worker.recognize(buffer);
      const text = (result?.data?.text || '').trim();
      const rawConfidence = Number(result?.data?.confidence ?? 0);
      const confidence = Math.min(1, Math.max(0, rawConfidence / 100));

      return { text, confidence };
    } catch (err) {
      this.logger.warn(
        `OCR extraction failed: ${err instanceof Error ? err.message : String(err)}`,
      );
      return { text: '', confidence: 0 };
    } finally {
      if (worker) {
        await worker.terminate().catch(() => undefined);
      }
    }
  }
}
