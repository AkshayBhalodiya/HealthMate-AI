import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { SupportedLanguage } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  AiAnalysis,
  AiAnalysisDocument,
} from '../ai-analysis/schemas/ai-analysis.schema';
import { StorageService } from '../common/storage/storage.service';
import { LabResult, LabResultDocument } from '../reports/schemas/lab-result.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { User, UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class PdfGeneratorService {
  constructor(
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    @InjectModel(LabResult.name)
    private readonly labResultModel: Model<LabResultDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    private readonly storageService: StorageService,
  ) {}

  async generateSummaryPdf(
    reportId: string,
    patientId: string,
    language?: SupportedLanguage,
  ): Promise<Buffer> {
    const report = await this.reportModel
      .findOne({
        _id: reportId,
        patientId: new Types.ObjectId(patientId),
        deletedAt: { $exists: false },
      })
      .exec();

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const analysisQuery: Record<string, unknown> = {
      reportId: report._id,
      patientId: new Types.ObjectId(patientId),
    };
    if (language) {
      analysisQuery.language = language;
    }

    const [analysis, labResults, user] = await Promise.all([
      this.analysisModel.findOne(analysisQuery).sort({ version: -1 }).exec(),
      this.labResultModel
        .find({ reportId: report._id, patientId: new Types.ObjectId(patientId) })
        .exec(),
      this.userModel.findById(patientId).exec(),
    ]);

    const pdfDoc = await PDFDocument.create();
    const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    let page = pdfDoc.addPage([595.28, 841.89]); // A4
    let y = 790;
    const margin = 50;
    const maxWidth = 495;

    const ensureSpace = (needed = 20) => {
      if (y - needed < 60) {
        page = pdfDoc.addPage([595.28, 841.89]);
        y = 790;
      }
    };

    const drawWrapped = (
      text: string,
      size: number,
      bold = false,
      color = rgb(0.06, 0.09, 0.16),
    ) => {
      const font = bold ? fontBold : fontRegular;
      const safeText = text.replace(/[^\x20-\x7E]/g, ' ');
      const words = safeText.split(/\s+/);
      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
          ensureSpace(size + 6);
          page.drawText(line, { x: margin, y, size, font, color });
          y -= size + 5;
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) {
        ensureSpace(size + 6);
        page.drawText(line, { x: margin, y, size, font, color });
        y -= size + 6;
      }
    };

    drawWrapped(
      'HealthMate AI - Medical Report Summary',
      17,
      true,
      rgb(0.06, 0.09, 0.16),
    );
    drawWrapped(
      `Generated: ${new Date().toISOString().slice(0, 10)}`,
      9.5,
      false,
      rgb(0.39, 0.45, 0.55),
    );
    y -= 8;

    drawWrapped(`Patient: ${user?.fullName || 'Patient'}`, 10.5);
    drawWrapped(`Report File: ${report.originalFileName}`, 10.5);
    drawWrapped(`Report Type: ${report.reportType}`, 10.5);
    if (report.reportDate) {
      drawWrapped(`Report Date: ${report.reportDate.toISOString().slice(0, 10)}`, 10.5);
    }
    if (analysis) {
      drawWrapped(
        `Analysis Version: v${analysis.version} (${analysis.language.toUpperCase()}) - Prompt ${analysis.promptVersion}`,
        10,
      );
    }
    y -= 10;

    drawWrapped('AI Summary', 13, true, rgb(0.15, 0.39, 0.92));
    drawWrapped(
      analysis?.reportSummary ||
        'No AI analysis has been generated for this report yet.',
      10.5,
    );
    y -= 8;

    if (analysis?.findings?.length) {
      drawWrapped('Laboratory Findings', 13, true, rgb(0.15, 0.39, 0.92));
      for (const f of analysis.findings) {
        drawWrapped(
          `- ${f.parameter}: ${f.observedValue} ${f.unit} (Ref: ${f.referenceRange || 'N/A'}) [${f.status}]`,
          10,
          true,
        );
        drawWrapped(`  ${f.explanation}`, 9.5, false, rgb(0.39, 0.45, 0.55));
      }
      y -= 8;
    } else if (labResults.length > 0) {
      drawWrapped('Extracted Lab Results', 13, true, rgb(0.15, 0.39, 0.92));
      for (const r of labResults) {
        drawWrapped(
          `- ${r.parameterName}: ${r.observedValue} ${r.unit} (Ref: ${r.referenceRange || 'N/A'}) [${r.status}]`,
          10,
        );
      }
      y -= 8;
    }

    if (analysis?.doctorDiscussionPoints?.length) {
      drawWrapped('Doctor Discussion Points', 12, true, rgb(0.15, 0.39, 0.92));
      for (const pt of analysis.doctorDiscussionPoints) {
        drawWrapped(`- ${pt}`, 10);
      }
      y -= 8;
    }

    if (
      analysis?.nutritionGuidance?.length ||
      analysis?.generalLifestyleGuidance?.length
    ) {
      drawWrapped(
        'General Nutrition & Lifestyle Education',
        12,
        true,
        rgb(0.15, 0.39, 0.92),
      );
      for (const pt of [
        ...(analysis.nutritionGuidance || []),
        ...(analysis.generalLifestyleGuidance || []),
      ]) {
        drawWrapped(`- ${pt}`, 10);
      }
      y -= 8;
    }

    drawWrapped(
      'Medical Disclaimer: This document is generated for educational purposes only and does not constitute medical advice, diagnosis, or treatment. Always consult a qualified physician.',
      9,
      false,
      rgb(0.39, 0.45, 0.55),
    );

    const pages = pdfDoc.getPages();
    pages.forEach((p, idx) => {
      p.drawText(`Page ${idx + 1} of ${pages.length}`, {
        x: 265,
        y: 28,
        size: 8.5,
        font: fontRegular,
        color: rgb(0.39, 0.45, 0.55),
      });
    });

    const bytes = await pdfDoc.save();
    return Buffer.from(bytes);
  }

  async generateCombinedPdf(
    reportId: string,
    patientId: string,
    language?: SupportedLanguage,
  ): Promise<Buffer> {
    const report = await this.reportModel
      .findOne({
        _id: reportId,
        patientId: new Types.ObjectId(patientId),
        deletedAt: { $exists: false },
      })
      .exec();

    if (!report) {
      throw new NotFoundException('Report not found');
    }

    const summaryPdfBuffer = await this.generateSummaryPdf(
      reportId,
      patientId,
      language,
    );
    const originalBuffer = await this.storageService.readPrivateObject(
      report.storageKey,
    );

    const combinedDoc = await PDFDocument.load(summaryPdfBuffer);

    if (report.mimeType === 'application/pdf') {
      const originalPdf = await PDFDocument.load(originalBuffer);
      const copiedPages = await combinedDoc.copyPages(
        originalPdf,
        originalPdf.getPageIndices(),
      );
      for (const page of copiedPages) {
        combinedDoc.addPage(page);
      }
    } else if (
      report.mimeType === 'image/png' ||
      report.mimeType === 'image/jpeg'
    ) {
      const image =
        report.mimeType === 'image/png'
          ? await combinedDoc.embedPng(originalBuffer)
          : await combinedDoc.embedJpg(originalBuffer);
      const page = combinedDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }

    const bytes = await combinedDoc.save();
    return Buffer.from(bytes);
  }
}
