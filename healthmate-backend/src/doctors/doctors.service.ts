import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import {
  AiAnalysis,
  AiAnalysisDocument,
} from '../ai-analysis/schemas/ai-analysis.schema';
import {
  Appointment,
  AppointmentDocument,
} from '../appointments/schemas/appointment.schema';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Report, ReportDocument } from '../reports/schemas/report.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { UpdateDoctorProfileDto } from './dto/update-doctor-profile.dto';
import { Doctor, DoctorDocument } from './schemas/doctor.schema';

@Injectable()
export class DoctorsService {
  constructor(
    @InjectModel(Doctor.name)
    private readonly doctorModel: Model<DoctorDocument>,
    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<AppointmentDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
    @InjectModel(Report.name)
    private readonly reportModel: Model<ReportDocument>,
    @InjectModel(AiAnalysis.name)
    private readonly analysisModel: Model<AiAnalysisDocument>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async getOrCreateProfile(userId: string): Promise<DoctorDocument | null> {
    return this.doctorModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();
  }

  async upsertProfile(
    userId: string,
    dto: UpdateDoctorProfileDto,
  ): Promise<DoctorDocument> {
    const updated = await this.doctorModel
      .findOneAndUpdate(
        { userId: new Types.ObjectId(userId) },
        {
          $set: {
            specialization: dto.specialization,
            licenseNumber: dto.licenseNumber,
            qualifications: dto.qualifications || [],
          },
        },
        { new: true, upsert: true },
      )
      .exec();
    return updated;
  }

  async listVerifiedDoctors() {
    return this.doctorModel.find().limit(50).exec();
  }

  async getAssignedPatients(doctorUserId: string) {
    const doctor = await this.getOrCreateProfile(doctorUserId);
    if (!doctor) return [];

    const appts = await this.appointmentModel
      .find({ doctorId: doctor._id })
      .select('patientId')
      .exec();
    const patientIds = Array.from(
      new Set(appts.map((a) => a.patientId.toString())),
    ).map((id) => new Types.ObjectId(id));

    if (patientIds.length === 0) return [];
    return this.userModel
      .find({ _id: { $in: patientIds } })
      .select('fullName email phone')
      .exec();
  }

  async getAssignedPatientRecord(doctorUserId: string, patientId: string) {
    const doctor = await this.getOrCreateProfile(doctorUserId);
    if (!doctor) {
      throw new ForbiddenException('Doctor profile is required');
    }

    const hasRelationship = await this.appointmentModel
      .exists({
        doctorId: doctor._id,
        patientId: new Types.ObjectId(patientId),
      })
      .exec();

    if (!hasRelationship) {
      throw new ForbiddenException(
        'Patient is not assigned to this doctor',
      );
    }

    const [patient, reports] = await Promise.all([
      this.userModel
        .findById(patientId)
        .select('fullName email phone')
        .exec(),
      this.reportModel
        .find({
          patientId: new Types.ObjectId(patientId),
          deletedAt: { $exists: false },
        })
        .sort({ createdAt: -1 })
        .exec(),
    ]);

    if (!patient) {
      throw new NotFoundException('Patient not found');
    }

    return { patient, reports };
  }

  async markAnalysisReviewed(
    doctorUserId: string,
    analysisId: string,
    ipAddress?: string,
  ) {
    const doctor = await this.getOrCreateProfile(doctorUserId);
    if (!doctor) {
      throw new ForbiddenException('Doctor profile is required');
    }

    const analysis = await this.analysisModel.findById(analysisId).exec();
    if (!analysis) {
      throw new NotFoundException('Analysis not found');
    }

    analysis.reviewedByDoctorId = doctor._id;
    analysis.requiresManualReview = false;
    const saved = await analysis.save();

    await this.auditLogsService.record({
      actorId: doctorUserId,
      actorRole: UserRole.DOCTOR,
      action: 'DOCTOR_REVIEW_ANALYSIS',
      resourceType: 'AiAnalysis',
      resourceId: saved._id.toString(),
      ipAddress,
    });

    return saved;
  }
}
