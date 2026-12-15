import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ReportStatus, ReportType } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import { StorageService } from '../common/storage/storage.service';
import { LabResult, LabResultDocument } from '../reports/schemas/lab-result.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { LabParserService } from './lab-parser.service';
import { OcrService } from './ocr.service';
import { PdfExtractorService } from './pdf-extractor.service';

@Injectable()
export class ReportExtractionService {
  private readonly logger = new Logger(ReportExtractionService.name);

  constructor(
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(LabResult.name)
    private readonly labResultModel: Model<LabResultDocument>,
    private readonly storageService: StorageService,
    private readonly pdfExtractor: PdfExtractorService,
    private readonly ocrService: OcrService,
    private readonly labParser: LabParserService,
  ) {}

  async extractAndValidate(reportId: string): Promise<{
    report: ReportDocument;
    labResults: LabResultDocument[];
    requiresManualReview: boolean;
    issues: string[];
  }> {
    const report = await this.reportModel.findById(reportId).exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }

    report.status = ReportStatus.EXTRACTING;
    report.processingError = undefined;
    await report.save();

    try {
      const buffer = await this.storageService.readPrivateObject(report.storageKey);

      let rawText = '';
      let pageCount = 1;
      let ocrConfidence: number | undefined;

      if (report.mimeType === 'application/pdf') {
        const pdfResult = await this.pdfExtractor.extractText(buffer);
        rawText = pdfResult.text;
        pageCount = pdfResult.pageCount;
        if (pdfResult.isScannedLikely) {
          ocrConfidence = 0.25;
        }
      } else {
        const ocrResult = await this.ocrService.extractTextFromImage(buffer);
        rawText = ocrResult.text;
        ocrConfidence = ocrResult.confidence;
      }

      report.status = ReportStatus.VALIDATING;
      await report.save();

      if (report.reportType === ReportType.OTHER && rawText) {
        report.reportType = this.labParser.detectReportType(rawText);
      }

      const parsedParams = this.labParser.parseLabResults(
        rawText,
        1,
        report.reportDate,
      );
      const validation = this.labParser.validateExtraction(
        parsedParams,
        rawText,
        ocrConfidence,
      );

      await this.labResultModel
        .deleteMany({ reportId: new Types.ObjectId(reportId) })
        .exec();

      const savedResults =
        parsedParams.length > 0
          ? await this.labResultModel.insertMany(
              parsedParams.map((item) => ({
                ...item,
                reportId: report._id,
                patientId: report.patientId,
              })),
            )
          : [];

      report.pageCount = pageCount;
      report.ocrConfidence = ocrConfidence;
      report.extractedTextPreview = rawText.slice(0, 8000);
      report.status = validation.requiresManualReview
        ? ReportStatus.NEEDS_REVIEW
        : ReportStatus.ANALYZING;
      await report.save();

      return {
        report,
        labResults: savedResults as unknown as LabResultDocument[],
        requiresManualReview: validation.requiresManualReview,
        issues: validation.issues,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.error(`Extraction failed for report ${reportId}: ${msg}`);
      report.status = ReportStatus.FAILED;
      report.processingError = msg;
      await report.save();
      throw err;
    }
  }

  async getLabResultsForReport(
    reportId: string,
    patientId: string,
  ): Promise<LabResultDocument[]> {
    return this.labResultModel
      .find({
        reportId: new Types.ObjectId(reportId),
        patientId: new Types.ObjectId(patientId),
      })
      .sort({ sourcePage: 1, parameterName: 1 })
      .exec();
  }
}
