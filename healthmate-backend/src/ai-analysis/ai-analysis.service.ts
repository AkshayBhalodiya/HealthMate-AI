import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ReportStatus, SupportedLanguage, UserRole } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { FileSecurityService } from '../common/storage/file-security.service';
import { StorageService } from '../common/storage/storage.service';
import { LabParserService } from '../report-processing/lab-parser.service';
import { OcrService } from '../report-processing/ocr.service';
import { PdfExtractorService } from '../report-processing/pdf-extractor.service';
import { ReportExtractionService } from '../report-processing/report-extraction.service';
import { LabResult, LabResultDocument } from '../reports/schemas/lab-result.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { REPORT_ANALYSIS_PROMPT_VERSION } from './prompts/report-analysis.prompt';
import { AI_PROVIDER_TOKEN, AiProvider } from './providers/ai-provider.interface';
import { AiAnalysis, AiAnalysisDocument } from './schemas/ai-analysis.schema';

@Injectable()
export class AiAnalysisService {
  constructor(
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(LabResult.name)
    private readonly labResultModel: Model<LabResultDocument>,
    @Inject(AI_PROVIDER_TOKEN)
    private readonly aiProvider: AiProvider,
    private readonly extractionService: ReportExtractionService,
    private readonly auditLogsService: AuditLogsService,
    private readonly storageService?: StorageService,
    private readonly fileSecurityService?: FileSecurityService,
    private readonly pdfExtractor?: PdfExtractorService,
    private readonly ocrService?: OcrService,
    private readonly labParser?: LabParserService,
  ) {}

  async analyzeReport(
    reportId: string,
    patientId: string,
    language: SupportedLanguage = SupportedLanguage.EN,
    ipAddress?: string,
  ): Promise<AiAnalysisDocument> {
    const report = await this.reportModel
      .findOne({ _id: reportId, deletedAt: { $exists: false } })
      .exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    if (report.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not have access to this report');
    }

    let labResults: Array<{
      parameterName: string;
      observedValue: string;
      unit: string;
      referenceRange: string;
      status: string;
      sourcePage: number;
    }> = await this.labResultModel
      .find({ reportId: report._id, patientId: report.patientId })
      .exec();

    if (labResults.length === 0 && !report.extractedTextPreview) {
      const extracted = await this.extractionService.extractAndValidate(reportId);
      labResults = extracted.labResults;
    }

    const refreshedReport = await this.reportModel.findById(reportId).exec();
    const textPreview =
      refreshedReport?.extractedTextPreview || report.extractedTextPreview || '';

    let fileBuffer: Buffer | undefined;
    if (this.storageService && report.storageKey) {
      try {
        fileBuffer = await this.storageService.readPrivateObject(
          report.storageKey,
        );
      } catch {
        fileBuffer = undefined;
      }
    }

    const payload = await this.aiProvider.analyzeReport({
      reportType: refreshedReport?.reportType || report.reportType,
      language,
      extractedTextPreview: textPreview,
      fileBuffer,
      mimeType: report.mimeType,
      labResults: labResults.map((r) => ({
        parameterName: r.parameterName,
        observedValue: r.observedValue,
        unit: r.unit,
        referenceRange: r.referenceRange,
        status: r.status,
        sourcePage: r.sourcePage,
      })),
    });

    const latestVersionDoc = await this.analysisModel
      .findOne({ reportId: report._id })
      .sort({ version: -1 })
      .exec();
    const nextVersion = (latestVersionDoc?.version ?? 0) + 1;

    const analysis = new this.analysisModel({
      reportId: report._id,
      patientId: new Types.ObjectId(patientId),
      version: nextVersion,
      language: payload.language,
      promptVersion: REPORT_ANALYSIS_PROMPT_VERSION,
      modelName: this.aiProvider.getModelName(),
      reportSummary: payload.reportSummary,
      findings: payload.findings,
      importantObservations: payload.importantObservations,
      doctorDiscussionPoints: payload.doctorDiscussionPoints,
      nutritionGuidance: payload.nutritionGuidance,
      generalLifestyleGuidance: payload.generalLifestyleGuidance,
      limitations: payload.limitations,
      requiresManualReview: payload.requiresManualReview,
    });

    const saved = await analysis.save();

    await this.reportModel
      .findByIdAndUpdate(report._id, {
        $set: {
          latestAnalysisId: saved._id,
          status: payload.requiresManualReview
            ? ReportStatus.NEEDS_REVIEW
            : ReportStatus.COMPLETED,
        },
      })
      .exec();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'AI_ANALYSIS_RUN',
      resourceType: 'AiAnalysis',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: {
        reportId,
        version: nextVersion,
        language,
        promptVersion: REPORT_ANALYSIS_PROMPT_VERSION,
      },
    });

    return saved;
  }

  async getAnalysisById(
    analysisId: string,
    patientId: string,
  ): Promise<AiAnalysisDocument> {
    const analysis = await this.analysisModel.findById(analysisId).exec();
    if (!analysis) {
      throw new NotFoundException('AI analysis not found');
    }
    if (analysis.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not have access to this analysis');
    }
    return analysis;
  }

  async listAnalysesForReport(
    reportId: string,
    patientId: string,
  ): Promise<AiAnalysisDocument[]> {
    const report = await this.reportModel
      .findOne({ _id: reportId, deletedAt: { $exists: false } })
      .exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    if (report.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not have access to this report');
    }

    return this.analysisModel
      .find({ reportId: report._id, patientId: report.patientId })
      .sort({ version: -1 })
      .exec();
  }

  async analyzeGuestReport(
    file: Express.Multer.File,
    language: SupportedLanguage = SupportedLanguage.EN,
  ) {
    if (!file) {
      throw new BadRequestException('Please upload a PDF, JPG, or PNG report');
    }

    if (this.fileSecurityService) {
      this.fileSecurityService.validateFileSize(file.size);
      this.fileSecurityService.validateMimeAndSignature(
        file.buffer,
        file.mimetype,
      );
      const scan = await this.fileSecurityService.scanForMalware(file.buffer);
      if (!scan.clean) {
        throw new BadRequestException(
          scan.reason || 'File failed security validation',
        );
      }
    }

    let rawText = '';
    if (file.mimetype === 'application/pdf' && this.pdfExtractor) {
      const pdfRes = await this.pdfExtractor.extractText(file.buffer);
      rawText = pdfRes.text;
    } else if (this.ocrService) {
      const ocrRes = await this.ocrService.extractTextFromImage(file.buffer);
      rawText = ocrRes.text;
    }

    const reportType = this.labParser
      ? this.labParser.detectReportType(rawText)
      : 'OTHER';
    const parsedLabs = this.labParser
      ? this.labParser.parseLabResults(rawText, 1)
      : [];

    const payload = await this.aiProvider.analyzeReport({
      reportType,
      language,
      extractedTextPreview: rawText.slice(0, 8000),
      fileBuffer: file.buffer,
      mimeType: file.mimetype,
      labResults: parsedLabs.map((r) => ({
        parameterName: r.parameterName,
        observedValue: r.observedValue,
        unit: r.unit,
        referenceRange: r.referenceRange,
        status: r.status,
        sourcePage: r.sourcePage,
      })),
    });

    return {
      ...payload,
      fileName: file.originalname,
      modelName: this.aiProvider.getModelName(),
    };
  }
}
