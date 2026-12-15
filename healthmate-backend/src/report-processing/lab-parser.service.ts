import { Injectable } from '@nestjs/common';
import { FindingStatus, ReportType } from '@healthmate/shared';

export interface ParsedLabParameter {
  parameterName: string;
  normalizedParameter: string;
  observedValue: string;
  numericValue?: number;
  unit: string;
  referenceRange: string;
  refLow?: number;
  refHigh?: number;
  status: FindingStatus;
  labFlag?: string;
  sourcePage: number;
  testDate?: Date;
}

export interface ExtractionValidationResult {
  valid: boolean;
  requiresManualReview: boolean;
  issues: string[];
}

const REPORT_TYPE_PATTERNS: Array<{ type: ReportType; pattern: RegExp }> = [
  { type: ReportType.CBC, pattern: /\b(cbc|complete blood count|hemoglobin|wbc|rbc|platelet)\b/i },
  { type: ReportType.LIPID_PROFILE, pattern: /\b(lipid profile|cholesterol|triglycerides|hdl|ldl)\b/i },
  { type: ReportType.LFT, pattern: /\b(liver function|lft|sgot|sgpt|ast|alt|bilirubin)\b/i },
  { type: ReportType.KFT, pattern: /\b(kidney function|kft|rft|creatinine|blood urea|bun|egfr)\b/i },
  { type: ReportType.THYROID, pattern: /\b(thyroid|tsh|t3|t4|ft3|ft4)\b/i },
  { type: ReportType.HBA1C, pattern: /\b(hba1c|glycated hemoglobin|a1c)\b/i },
  { type: ReportType.BLOOD_GLUCOSE, pattern: /\b(blood glucose|fasting blood sugar|fbs|ppbs|rbs)\b/i },
  { type: ReportType.VITAMIN_D, pattern: /\b(vitamin d|25-oh|cholecalciferol)\b/i },
  { type: ReportType.VITAMIN_B12, pattern: /\b(vitamin b12|cobalamin)\b/i },
  { type: ReportType.URINE_ROUTINE, pattern: /\b(urine routine|urinalysis|urine microscopy)\b/i },
];

// Matches lines like: "Hemoglobin  13.5  g/dL  12.0 - 16.0" or "TSH: 4.8 uIU/mL (0.4 - 4.2) High"
const LAB_LINE_REGEX =
  /^([A-Za-z][A-Za-z0-9\s/()\-]{2,45}?)\s*[:\t ]+\s*(\d+(?:\.\d+)?)\s*([a-zA-Z%µμ/^0-9.]+)?\s*(?:\(?\s*(\d+(?:\.\d+)?\s*[-–to]+\s*\d+(?:\.\d+)?)\s*\)?)?\s*(high|low|normal|abnormal|H|L)?$/i;

@Injectable()
export class LabParserService {
  detectReportType(text: string): ReportType {
    for (const entry of REPORT_TYPE_PATTERNS) {
      if (entry.pattern.test(text)) {
        return entry.type;
      }
    }
    return ReportType.OTHER;
  }

  parseLabResults(
    text: string,
    sourcePage = 1,
    testDate?: Date,
  ): ParsedLabParameter[] {
    if (!text) return [];
    const lines = text
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length >= 6);

    const parsed: ParsedLabParameter[] = [];
    for (const line of lines) {
      const match = line.match(LAB_LINE_REGEX);
      if (!match) continue;

      const parameterName = match[1].trim();
      const observedValue = match[2].trim();
      const numericValue = Number(observedValue);
      const unit = (match[3] || '').trim();
      const referenceRange = (match[4] || '').trim();
      const labFlag = match[5]?.trim();

      if (Number.isNaN(numericValue)) continue;

      const { refLow, refHigh } = this.parseRangeBounds(referenceRange);
      const status = this.evaluateStatus(numericValue, refLow, refHigh, labFlag);

      parsed.push({
        parameterName,
        normalizedParameter: this.normalizeParameterName(parameterName),
        observedValue,
        numericValue,
        unit,
        referenceRange,
        refLow,
        refHigh,
        status,
        labFlag,
        sourcePage,
        testDate,
      });
    }

    return parsed;
  }

  validateExtraction(
    results: ParsedLabParameter[],
    rawText: string,
    ocrConfidence?: number,
  ): ExtractionValidationResult {
    const issues: string[] = [];

    if (!rawText || rawText.trim().length < 20) {
      issues.push('Unreadable or empty text extracted from report');
    }
    if (typeof ocrConfidence === 'number' && ocrConfidence < 0.6) {
      issues.push(
        `Low OCR confidence (${Math.round(ocrConfidence * 100)}%); manual verification recommended`,
      );
    }
    if (results.length === 0) {
      issues.push('No structured laboratory parameters could be reliably extracted');
    } else {
      const missingRanges = results.filter((r) => !r.referenceRange).length;
      if (missingRanges === results.length) {
        issues.push('Laboratory reference ranges were not detected in the report');
      }
    }

    return {
      valid: issues.length === 0,
      requiresManualReview: issues.length > 0,
      issues,
    };
  }

  private normalizeParameterName(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  }

  private parseRangeBounds(range: string): { refLow?: number; refHigh?: number } {
    if (!range) return {};
    const m = range.match(/(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)/i);
    if (!m) return {};
    const refLow = Number(m[1]);
    const refHigh = Number(m[2]);
    if (Number.isNaN(refLow) || Number.isNaN(refHigh)) return {};
    return { refLow, refHigh };
  }

  private evaluateStatus(
    value: number,
    refLow?: number,
    refHigh?: number,
    labFlag?: string,
  ): FindingStatus {
    if (typeof refLow === 'number' && typeof refHigh === 'number') {
      if (value < refLow || value > refHigh) {
        return FindingStatus.OUTSIDE_RANGE;
      }
      return FindingStatus.WITHIN_RANGE;
    }
    if (labFlag) {
      if (/^(high|low|abnormal|h|l)$/i.test(labFlag)) {
        return FindingStatus.OUTSIDE_RANGE;
      }
      if (/^normal$/i.test(labFlag)) {
        return FindingStatus.WITHIN_RANGE;
      }
    }
    return FindingStatus.UNKNOWN;
  }
}
