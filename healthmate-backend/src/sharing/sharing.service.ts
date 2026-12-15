import {
  ForbiddenException,
  GoneException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from '@healthmate/shared';
import * as argon2 from 'argon2';
import { createHash, randomBytes } from 'crypto';
import { Model, Types } from 'mongoose';
import {
  AiAnalysis,
  AiAnalysisDocument,
} from '../ai-analysis/schemas/ai-analysis.schema';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { StorageService } from '../common/storage/storage.service';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { CreateShareDto } from './dto/create-share.dto';
import { Share, ShareDocument } from './schemas/share.schema';

@Injectable()
export class SharingService {
  constructor(
    @InjectModel(Share.name)
    private readonly shareModel: Model<ShareDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    private readonly storageService: StorageService,
    private readonly auditLogsService: AuditLogsService,
    private readonly configService: ConfigService,
  ) {}

  async createShare(
    patientId: string,
    dto: CreateShareDto,
    ipAddress?: string,
  ) {
    const report = await this.reportModel
      .findOne({ _id: dto.reportId, deletedAt: { $exists: false } })
      .exec();

    if (!report) {
      throw new NotFoundException('Report not found');
    }
    if (report.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not own this report');
    }

    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = this.hashToken(rawToken);
    const expiresInHours = dto.expiresInHours ?? 72;
    const expiresAt = new Date(Date.now() + expiresInHours * 3600 * 1000);

    const passwordHash = dto.password
      ? await argon2.hash(dto.password, { type: argon2.argon2id })
      : undefined;

    const share = new this.shareModel({
      reportId: report._id,
      patientId: new Types.ObjectId(patientId),
      recipientType: dto.recipientType,
      recipientEmail: dto.recipientEmail,
      tokenHash,
      canDownload: Boolean(dto.canDownload),
      passwordHash,
      expiresAt,
    });

    const saved = await share.save();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'SHARE_CREATE',
      resourceType: 'Share',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: {
        reportId: report._id.toString(),
        recipientType: dto.recipientType,
        expiresAt: expiresAt.toISOString(),
      },
    });

    const frontendUrl =
      this.configService.get<string>('frontendUrl') || 'http://localhost:3000';

    return {
      share: saved,
      shareUrl: `${frontendUrl}/shared/${rawToken}`,
      token: rawToken,
    };
  }

  async listSharesForPatient(patientId: string): Promise<ShareDocument[]> {
    return this.shareModel
      .find({ patientId: new Types.ObjectId(patientId) })
      .sort({ createdAt: -1 })
      .exec();
  }

  async accessSharedReport(
    rawToken: string,
    password?: string,
    ipAddress?: string,
    userAgent?: string,
  ) {
    const tokenHash = this.hashToken(rawToken);
    const share = await this.shareModel
      .findOne({ tokenHash })
      .select('+passwordHash')
      .exec();

    if (!share) {
      throw new NotFoundException('Share link not found');
    }
    if (share.revokedAt) {
      throw new GoneException('This share link has been revoked');
    }
    if (share.expiresAt.getTime() <= Date.now()) {
      throw new GoneException('This share link has expired');
    }

    if (share.passwordHash) {
      if (!password) {
        throw new UnauthorizedException('Password is required to open this link');
      }
      const valid = await argon2.verify(share.passwordHash, password);
      if (!valid) {
        throw new UnauthorizedException('Incorrect share password');
      }
    }

    const report = await this.reportModel
      .findOne({ _id: share.reportId, deletedAt: { $exists: false } })
      .exec();
    if (!report) {
      throw new NotFoundException('Shared report is no longer available');
    }

    const latestAnalysis = await this.analysisModel
      .findOne({ reportId: report._id })
      .sort({ version: -1 })
      .exec();

    const downloadUrl = share.canDownload
      ? await this.storageService.getSignedDownloadUrl(report.storageKey, 180)
      : null;

    share.accessCount += 1;
    share.lastAccessedAt = new Date();
    share.accessHistory.push({
      accessedAt: new Date(),
      ipAddress,
      userAgent,
    });
    await share.save();

    await this.auditLogsService.record({
      action: 'SHARE_ACCESS',
      resourceType: 'Share',
      resourceId: share._id.toString(),
      ipAddress,
      userAgent,
      metadata: { reportId: report._id.toString() },
    });

    return {
      report: {
        id: report._id.toString(),
        originalFileName: report.originalFileName,
        reportType: report.reportType,
        reportDate: report.reportDate,
      },
      analysis: latestAnalysis,
      canDownload: share.canDownload,
      downloadUrl,
      expiresAt: share.expiresAt,
    };
  }

  async revokeShare(
    shareId: string,
    patientId: string,
    ipAddress?: string,
  ): Promise<{ revoked: true }> {
    const share = await this.shareModel.findById(shareId).exec();
    if (!share) {
      throw new NotFoundException('Share link not found');
    }
    if (share.patientId.toString() !== patientId) {
      throw new ForbiddenException('You do not own this share link');
    }
    share.revokedAt = new Date();
    await share.save();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'SHARE_REVOKE',
      resourceType: 'Share',
      resourceId: share._id.toString(),
      ipAddress,
    });

    return { revoked: true };
  }

  private hashToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }
}
