import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole, UserStatus } from '@healthmate/shared';
import { Model } from 'mongoose';
import {
  AiAnalysis,
  AiAnalysisDocument,
} from '../ai-analysis/schemas/ai-analysis.schema';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { Doctor, DoctorDocument } from '../doctors/schemas/doctor.schema';
import { Hospital, HospitalDocument } from '../hospitals/schemas/hospital.schema';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import {
  Subscription,
  SubscriptionDocument,
} from './schemas/subscription.schema';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Hospital.name)
    private readonly hospitalModel: Model<HospitalDocument>,
    @InjectModel(Doctor.name)
    private readonly doctorModel: Model<DoctorDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    @InjectModel(Subscription.name)
    private readonly subscriptionModel: Model<SubscriptionDocument>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async getAnalytics() {
    const [
      totalUsers,
      totalPatients,
      totalDoctors,
      totalHospitals,
      totalReports,
      totalAnalyses,
    ] = await Promise.all([
      this.userModel.countDocuments().exec(),
      this.userModel.countDocuments({ role: UserRole.PATIENT }).exec(),
      this.doctorModel.countDocuments().exec(),
      this.hospitalModel.countDocuments().exec(),
      this.reportModel.countDocuments({ deletedAt: { $exists: false } }).exec(),
      this.analysisModel.countDocuments().exec(),
    ]);

    return {
      totalUsers,
      totalPatients,
      totalDoctors,
      totalHospitals,
      totalReports,
      totalAnalyses,
    };
  }

  async listUsers(
    query: PaginationQueryDto,
    role?: UserRole,
    status?: UserStatus,
    search?: string,
  ) {
    const filter: Record<string, unknown> = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    if (search && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { fullName: { $regex: escaped, $options: 'i' } },
        { email: { $regex: escaped, $options: 'i' } },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [items, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);
    return {
      items,
      meta: { page: query.page, limit: query.limit, total },
    };
  }

  async updateUserRoleAndStatus(
    targetUserId: string,
    actorId: string,
    payload: { role?: UserRole; status?: UserStatus },
    ipAddress?: string,
  ): Promise<UserDocument> {
    if (targetUserId === actorId) {
      throw new BadRequestException(
        'You cannot change your own role or suspend your own account.',
      );
    }

    const updated = await this.userModel
      .findByIdAndUpdate(targetUserId, { $set: payload }, { new: true })
      .exec();
    if (!updated) {
      throw new NotFoundException('User not found');
    }

    await this.auditLogsService.record({
      actorId,
      actorRole: UserRole.SUPER_ADMIN,
      action: 'ADMIN_USER_UPDATE',
      resourceType: 'User',
      resourceId: targetUserId,
      ipAddress,
      metadata: payload,
    });

    return updated;
  }

  async listSubscriptions(): Promise<SubscriptionDocument[]> {
    return this.subscriptionModel.find().sort({ createdAt: -1 }).exec();
  }
}
