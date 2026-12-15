import { Injectable, Logger } from '@nestjs/common';

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  isScannedLikely: boolean;
}

@Injectable()
export class PdfExtractorService {
  private readonly logger = new Logger(PdfExtractorService.name);

  async extractText(buffer: Buffer): Promise<PdfExtractionResult> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParseModule = require('pdf-parse');

      let text = '';
      let pageCount = 1;

      if (typeof pdfParseModule?.PDFParse === 'function') {
        const parser = new pdfParseModule.PDFParse({ data: buffer });
        try {
          const result = await parser.getText();
          text = (result?.text || '').trim();
          pageCount = Math.max(
            1,
            Number(result?.total || result?.pages?.length || 1),
          );
        } finally {
          await parser.destroy().catch(() => undefined);
        }
      } else if (typeof pdfParseModule === 'function') {
        const data = await pdfParseModule(buffer);
        text = (data?.text || '').trim();
        pageCount = Math.max(1, Number(data?.numpages || 1));
      }

      const isScannedLikely = text.length < 40;
      return { text, pageCount, isScannedLikely };
    } catch (err) {
      this.logger.warn(
        `PDF text extraction failed: ${err instanceof Error ? err.message : String(err)}`,
      );
      return {
        text: '',
        pageCount: 1,
        isScannedLikely: true,
      };
    }
  }
}
