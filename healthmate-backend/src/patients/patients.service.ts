import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ReportStatus, SupportedLanguage } from '@healthmate/shared';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { UpdatePatientProfileDto } from './dto/update-patient-profile.dto';
import {
  PatientProfile,
  PatientProfileDocument,
} from './schemas/patient-profile.schema';

@Injectable()
export class PatientsService {
  constructor(
    @InjectModel(PatientProfile.name)
    private readonly profileModel: Model<PatientProfileDocument>,
    @InjectModel(Report.name)
    private readonly reportModel?: Model<ReportDocument>,
  ) {}

  calculateCompletionPercent(profile: Partial<PatientProfile>): number {
    const checks = [
      Boolean(profile.dateOfBirth),
      Boolean(profile.gender),
      typeof profile.heightCm === 'number',
      typeof profile.weightKg === 'number',
      Boolean(profile.preferredLanguage),
      Boolean(profile.emergencyContact?.name && profile.emergencyContact?.phone),
      Array.isArray(profile.allergies),
      Array.isArray(profile.medicalHistory),
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }

  async ensureProfile(userId: string): Promise<PatientProfileDocument> {
    const objectId = new Types.ObjectId(userId);
    const existing = await this.profileModel.findOne({ userId: objectId }).exec();
    if (existing) {
      return existing;
    }
    const created = new this.profileModel({
      userId: objectId,
      preferredLanguage: SupportedLanguage.EN,
      profileCompletionPercent: 13,
    });
    return created.save();
  }

  async updateProfile(
    userId: string,
    dto: UpdatePatientProfileDto,
  ): Promise<PatientProfileDocument> {
    const profile = await this.ensureProfile(userId);
    const merged: Partial<PatientProfile> = {
      dateOfBirth: dto.dateOfBirth
        ? new Date(dto.dateOfBirth)
        : profile.dateOfBirth,
      gender: dto.gender ?? profile.gender,
      heightCm: dto.heightCm ?? profile.heightCm,
      weightKg: dto.weightKg ?? profile.weightKg,
      preferredLanguage: dto.preferredLanguage ?? profile.preferredLanguage,
      emergencyContact: dto.emergencyContact ?? profile.emergencyContact,
      medicalHistory: dto.medicalHistory ?? profile.medicalHistory,
      allergies: dto.allergies ?? profile.allergies,
      currentMedications: dto.currentMedications ?? profile.currentMedications,
    };
    const profileCompletionPercent = this.calculateCompletionPercent(merged);

    const updated = await this.profileModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        { $set: { ...merged, profileCompletionPercent } },
        { new: true },
      )
      .exec();

    return updated ?? profile;
  }

  async getDashboardSummary(userId: string) {
    const profile = await this.ensureProfile(userId);
    const patientObjectId = new Types.ObjectId(userId);

    let totalReports = 0;
    let completedAnalyses = 0;
    let recentReports: Array<{
      id: string;
      originalFileName: string;
      reportType: string;
      uploadedAt: string;
      status: string;
    }> = [];

    if (this.reportModel) {
      const baseFilter = {
        patientId: patientObjectId,
        deletedAt: { $exists: false },
      };
      const [total, completed, recent] = await Promise.all([
        this.reportModel.countDocuments(baseFilter).exec(),
        this.reportModel
          .countDocuments({ ...baseFilter, status: ReportStatus.COMPLETED })
          .exec(),
        this.reportModel
          .find(baseFilter)
          .sort({ createdAt: -1 })
          .limit(5)
          .exec(),
      ]);
      totalReports = total;
      completedAnalyses = completed;
      recentReports = recent.map((r) => ({
        id: r._id.toString(),
        originalFileName: r.originalFileName,
        reportType: r.reportType,
        uploadedAt: ((r as unknown as { createdAt?: Date }).createdAt || new Date()).toISOString(),
        status: r.status,
      }));
    }

    return {
      profileCompletionPercent: profile.profileCompletionPercent,
      preferredLanguage: profile.preferredLanguage,
      overview: {
        totalReports,
        completedAnalyses,
        upcomingAppointments: 0,
        pendingFollowUps: 0,
      },
      recentReports,
      upcomingAppointments: [],
      timelinePoints: [],
    };
  }
}
