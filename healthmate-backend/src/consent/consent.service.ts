import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { UpdateConsentDto } from './dto/update-consent.dto';
import { Consent, ConsentDocument, ConsentType } from './schemas/consent.schema';

@Injectable()
export class ConsentService {
  constructor(
    @InjectModel(Consent.name)
    private readonly consentModel: Model<ConsentDocument>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async getLatestPreferences(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    const records = await this.consentModel
      .find({ userId: userObjectId })
      .sort({ createdAt: -1 })
      .exec();

    const latestByType = new Map<ConsentType, ConsentDocument>();
    for (const record of records) {
      if (!latestByType.has(record.consentType)) {
        latestByType.set(record.consentType, record);
      }
    }

    return Object.values(ConsentType).map((type) => {
      const found = latestByType.get(type);
      return {
        consentType: type,
        granted: found ? found.granted : false,
        version: found ? found.version : '1.0',
        updatedAt: found?.grantedAt ?? found?.revokedAt ?? null,
      };
    });
  }

  async setConsent(
    userId: string,
    dto: UpdateConsentDto,
    ipAddress?: string,
  ): Promise<ConsentDocument> {
    const now = new Date();
    const record = new this.consentModel({
      userId: new Types.ObjectId(userId),
      consentType: dto.consentType,
      granted: dto.granted,
      version: dto.version || '1.0',
      grantedAt: dto.granted ? now : undefined,
      revokedAt: dto.granted ? undefined : now,
      ipAddress,
    });
    const saved = await record.save();

    await this.auditLogsService.record({
      actorId: userId,
      action: dto.granted ? 'CONSENT_GRANTED' : 'CONSENT_REVOKED',
      resourceType: 'Consent',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: { consentType: dto.consentType, version: saved.version },
    });

    return saved;
  }
}
