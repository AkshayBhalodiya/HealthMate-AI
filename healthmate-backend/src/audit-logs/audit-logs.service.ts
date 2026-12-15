import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { AuditLog, AuditLogDocument } from './schemas/audit-log.schema';

export interface RecordAuditInput {
  actorId?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectModel(AuditLog.name)
    private readonly auditModel: Model<AuditLogDocument>,
  ) {}

  async record(input: RecordAuditInput): Promise<AuditLogDocument> {
    const entry = new this.auditModel({
      actorId: input.actorId ? new Types.ObjectId(input.actorId) : undefined,
      actorRole: input.actorRole,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      metadata: input.metadata,
    });
    return entry.save();
  }

  async findForActor(actorId: string, query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const filter = { actorId: new Types.ObjectId(actorId) };
    const [items, total] = await Promise.all([
      this.auditModel
        .find(filter)
        .sort({ createdAt: query.sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.auditModel.countDocuments(filter).exec(),
    ]);
    return {
      items,
      meta: { page: query.page, limit: query.limit, total },
    };
  }

  async findAll(query: PaginationQueryDto) {
    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.auditModel
        .find()
        .sort({ createdAt: query.sortOrder === 'asc' ? 1 : -1 })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.auditModel.countDocuments().exec(),
    ]);
    return {
      items,
      meta: { page: query.page, limit: query.limit, total },
    };
  }
}
