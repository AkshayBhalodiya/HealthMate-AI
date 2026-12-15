import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ReportStatus, ReportType, UserRole } from '@healthmate/shared';
import { randomUUID } from 'crypto';
import { Model, Types } from 'mongoose';
import * as path from 'path';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { FileSecurityService } from '../common/storage/file-security.service';
import { StorageService } from '../common/storage/storage.service';
import { ReportProcessingQueueService } from '../report-processing/report-processing.queue';
import { ReportQueryDto } from './dto/report-query.dto';
import { UploadReportDto } from './dto/upload-report.dto';
import { Report, ReportDocument } from './schemas/report.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    private readonly fileSecurityService: FileSecurityService,
    private readonly storageService: StorageService,
    private readonly queueService: ReportProcessingQueueService,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async uploadReport(
    patientId: string,
    file: Express.Multer.File,
    dto: UploadReportDto,
    ipAddress?: string,
  ): Promise<ReportDocument> {
    if (!file) {
      throw new BadRequestException('No report file provided');
    }

    this.fileSecurityService.validateFileSize(file.size);
    const verifiedMime = this.fileSecurityService.validateMimeAndSignature(
      file.buffer,
      file.mimetype,
    );

    const scanResult = await this.fileSecurityService.scanForMalware(file.buffer);
    if (!scanResult.clean) {
      throw new BadRequestException(
        scanResult.reason || 'File failed security scan',
      );
    }

    const checksumSha256 = this.fileSecurityService.computeSha256(file.buffer);
    const duplicate = await this.reportModel
      .findOne({
        patientId: new Types.ObjectId(patientId),
        checksumSha256,
        deletedAt: { $exists: false },
      })
      .exec();

    if (duplicate) {
      throw new ConflictException(
        `Duplicate report detected: already uploaded as "${duplicate.originalFileName}"`,
      );
    }

    const ext = path.extname(file.originalname || '').toLowerCase() || '.bin';
    const storageKey = `patients/${patientId}/reports/${randomUUID()}${ext}`;

    await this.storageService.uploadPrivateObject(
      storageKey,
      file.buffer,
      verifiedMime,
    );

    const report = new this.reportModel({
      patientId: new Types.ObjectId(patientId),
      originalFileName: file.originalname,
      mimeType: verifiedMime,
      sizeBytes: file.size,
      checksumSha256,
      storageKey,
      reportType: dto.reportType || ReportType.OTHER,
      reportDate: dto.reportDate ? new Date(dto.reportDate) : undefined,
      labName: dto.labName,
      status: ReportStatus.UPLOADED,
    });

    const saved = await report.save();

    const queueResult = await this.queueService.enqueueReportProcessing({
      reportId: saved._id.toString(),
      patientId,
    });

    if (queueResult.queued) {
      saved.status = ReportStatus.QUEUED;
      await saved.save();
    }

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'REPORT_UPLOAD',
      resourceType: 'Report',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: {
        fileName: saved.originalFileName,
        mimeType: verifiedMime,
        sizeBytes: file.size,
        queued: queueResult.queued,
      },
    });

    return saved;
  }

  async findAllForPatient(patientId: string, query: ReportQueryDto) {
    const filter: Record<string, unknown> = {
      patientId: new Types.ObjectId(patientId),
      deletedAt: { $exists: false },
    };

    if (query.reportType) {
      filter.reportType = query.reportType;
    }
    if (query.status) {
      filter.status = query.status;
    }
    if (query.from || query.to) {
      const dateRange: Record<string, Date> = {};
      if (query.from) dateRange.$gte = new Date(query.from);
      if (query.to) dateRange.$lte = new Date(query.to);
      filter.createdAt = dateRange;
    }
    if (query.search) {
      filter.originalFileName = {
        $regex: query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
        $options: 'i',
      };
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.reportModel
        .find(filter)
        .sort({ createdAt: query.sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.reportModel.countDocuments(filter).exec(),
    ]);

    return {
      items,
      meta: { page: query.page, limit: query.limit, total },
    };
  }

  async findOneOwned(reportId: string, patientId: string): Promise<ReportDocument> {
    const report = await this.reportModel
      .findOne({ _id: reportId, deletedAt: { $exists: false } })
      .exec();
    if (!report) {
      throw new NotFoundException('Report not found');
    }
    if (report.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not have access to this report');
    }
    return report;
  }

  async getSignedDownloadUrl(
    reportId: string,
    patientId: string,
    ipAddress?: string,
  ): Promise<{ url: string; expiresInSeconds: number }> {
    const report = await this.findOneOwned(reportId, patientId);
    const expiresInSeconds = 300;
    const url = await this.storageService.getSignedDownloadUrl(
      report.storageKey,
      expiresInSeconds,
    );

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'REPORT_DOWNLOAD',
      resourceType: 'Report',
      resourceId: report._id.toString(),
      ipAddress,
    });

    return { url, expiresInSeconds };
  }

  async softDelete(
    reportId: string,
    patientId: string,
    ipAddress?: string,
  ): Promise<{ deleted: true }> {
    const report = await this.findOneOwned(reportId, patientId);
    report.deletedAt = new Date();
    await report.save();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'REPORT_DELETE',
      resourceType: 'Report',
      resourceId: report._id.toString(),
      ipAddress,
    });

    return { deleted: true };
  }
}
