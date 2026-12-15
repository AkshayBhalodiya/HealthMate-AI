import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { LabResult, LabResultDocument } from '../reports/schemas/lab-result.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import {
  MedicalRecord,
  MedicalRecordDocument,
} from './schemas/medical-record.schema';

export interface ComparedParameter {
  parameterName: string;
  normalizedParameter: string;
  previousValue: string | null;
  previousUnit: string;
  previousReferenceRange: string;
  currentValue: string | null;
  currentUnit: string;
  currentReferenceRange: string;
  difference: number | null;
  comparable: boolean;
  comparabilityNote: string;
}

@Injectable()
export class MedicalRecordsService {
  constructor(
    @InjectModel(MedicalRecord.name)
    private readonly medicalRecordModel: Model<MedicalRecordDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(LabResult.name)
    private readonly labResultModel: Model<LabResultDocument>,
  ) {}

  async getTimeline(patientId: string, parameter?: string) {
    const patientObjectId = new Types.ObjectId(patientId);
    const labFilter: Record<string, unknown> = { patientId: patientObjectId };
    if (parameter) {
      labFilter.normalizedParameter = parameter.toLowerCase().trim();
    }

    const [reports, labResults, records] = await Promise.all([
      this.reportModel
        .find({ patientId: patientObjectId, deletedAt: { $exists: false } })
        .sort({ reportDate: -1, createdAt: -1 })
        .exec(),
      this.labResultModel
        .find(labFilter)
        .sort({ testDate: 1, createdAt: 1 })
        .exec(),
      this.medicalRecordModel
        .find({ patientId: patientObjectId })
        .sort({ recordDate: -1 })
        .exec(),
    ]);

    const parameters = Array.from(
      new Set(labResults.map((l) => l.parameterName)),
    );

    const trendPoints = labResults
      .filter((l) => typeof l.numericValue === 'number')
      .map((l) => ({
        date: (
          l.testDate ||
          (l as unknown as { createdAt?: Date }).createdAt ||
          new Date()
        )
          .toISOString()
          .slice(0, 10),
        parameter: l.parameterName,
        normalizedParameter: l.normalizedParameter,
        value: l.numericValue as number,
        unit: l.unit,
        referenceRange: l.referenceRange,
      }));

    return {
      reports,
      records,
      parameters,
      trendPoints,
    };
  }

  async compareReports(
    patientId: string,
    baselineReportId: string,
    currentReportId: string,
  ) {
    if (!baselineReportId || !currentReportId) {
      throw new BadRequestException(
        'Both baselineId and currentId query parameters are required',
      );
    }

    const [baselineReport, currentReport] = await Promise.all([
      this.reportModel
        .findOne({ _id: baselineReportId, deletedAt: { $exists: false } })
        .exec(),
      this.reportModel
        .findOne({ _id: currentReportId, deletedAt: { $exists: false } })
        .exec(),
    ]);

    if (!baselineReport || !currentReport) {
      throw new NotFoundException('One or both reports were not found');
    }

    if (
      baselineReport.patientId.toString() !== patientId ||
      currentReport.patientId.toString() !== patientId
    ) {
      throw new ForbiddenException(
        'You do not have access to one or both reports',
      );
    }

    const [baselineLabs, currentLabs] = await Promise.all([
      this.labResultModel
        .find({
          reportId: baselineReport._id,
          patientId: new Types.ObjectId(patientId),
        })
        .exec(),
      this.labResultModel
        .find({
          reportId: currentReport._id,
          patientId: new Types.ObjectId(patientId),
        })
        .exec(),
    ]);

    const baselineMap = new Map(
      baselineLabs.map((l) => [l.normalizedParameter, l]),
    );
    const currentMap = new Map(
      currentLabs.map((l) => [l.normalizedParameter, l]),
    );

    const allKeys = Array.from(
      new Set([...baselineMap.keys(), ...currentMap.keys()]),
    );

    const comparisons: ComparedParameter[] = allKeys.map((key) => {
      const prev = baselineMap.get(key);
      const curr = currentMap.get(key);

      const prevUnit = (prev?.unit || '').trim();
      const currUnit = (curr?.unit || '').trim();
      const prevRange = (prev?.referenceRange || '').trim();
      const currRange = (curr?.referenceRange || '').trim();

      let comparable = Boolean(prev && curr);
      let comparabilityNote = 'Directly comparable';
      let difference: number | null = null;

      if (!prev || !curr) {
        comparable = false;
        comparabilityNote = 'Parameter present in only one of the two reports';
      } else if (prevUnit.toLowerCase() !== currUnit.toLowerCase()) {
        comparable = false;
        comparabilityNote = `Units differ (${prevUnit || 'none'} vs ${currUnit || 'none'}); direct numeric comparison omitted`;
      } else if (prevRange && currRange && prevRange !== currRange) {
        comparable = false;
        comparabilityNote = `Laboratory reference ranges differ (${prevRange} vs ${currRange}); methods may vary`;
      } else if (
        typeof prev.numericValue === 'number' &&
        typeof curr.numericValue === 'number'
      ) {
        difference = Number((curr.numericValue - prev.numericValue).toFixed(3));
      }

      return {
        parameterName: curr?.parameterName || prev?.parameterName || key,
        normalizedParameter: key,
        previousValue: prev?.observedValue ?? null,
        previousUnit: prevUnit,
        previousReferenceRange: prevRange,
        currentValue: curr?.observedValue ?? null,
        currentUnit: currUnit,
        currentReferenceRange: currRange,
        difference,
        comparable,
        comparabilityNote,
      };
    });

    return {
      baselineReport: {
        id: baselineReport._id.toString(),
        fileName: baselineReport.originalFileName,
        reportType: baselineReport.reportType,
        date:
          baselineReport.reportDate ||
          (baselineReport as unknown as { createdAt?: Date }).createdAt,
      },
      currentReport: {
        id: currentReport._id.toString(),
        fileName: currentReport.originalFileName,
        reportType: currentReport.reportType,
        date:
          currentReport.reportDate ||
          (currentReport as unknown as { createdAt?: Date }).createdAt,
      },
      comparisons,
    };
  }
}
