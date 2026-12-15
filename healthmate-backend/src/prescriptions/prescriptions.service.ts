import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Doctor, DoctorDocument } from '../doctors/schemas/doctor.schema';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import {
  Prescription,
  PrescriptionDocument,
} from './schemas/prescription.schema';

@Injectable()
export class PrescriptionsService {
  constructor(
    @InjectModel(Prescription.name)
    private readonly prescriptionModel: Model<PrescriptionDocument>,
    @InjectModel(Doctor.name)
    private readonly doctorModel: Model<DoctorDocument>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(
    doctorUserId: string,
    dto: CreatePrescriptionDto,
    ipAddress?: string,
  ): Promise<PrescriptionDocument> {
    const doctor = await this.doctorModel
      .findOne({ userId: new Types.ObjectId(doctorUserId) })
      .exec();
    if (!doctor) {
      throw new NotFoundException('Doctor profile not found');
    }

    const created = new this.prescriptionModel({
      patientId: new Types.ObjectId(dto.patientId),
      doctorId: doctor._id,
      appointmentId: dto.appointmentId
        ? new Types.ObjectId(dto.appointmentId)
        : undefined,
      medications: dto.medications,
      diagnosisNotes: dto.diagnosisNotes,
      issuedAt: new Date(),
    });

    const saved = await created.save();

    await this.auditLogsService.record({
      actorId: doctorUserId,
      actorRole: UserRole.DOCTOR,
      action: 'PRESCRIPTION_CREATE',
      resourceType: 'Prescription',
      resourceId: saved._id.toString(),
      ipAddress,
      metadata: { patientId: dto.patientId },
    });

    return saved;
  }

  async listForUser(userId: string, role: UserRole) {
    if (role === UserRole.DOCTOR) {
      const doctor = await this.doctorModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .exec();
      if (!doctor) return [];
      return this.prescriptionModel
        .find({ doctorId: doctor._id })
        .sort({ issuedAt: -1 })
        .exec();
    }

    return this.prescriptionModel
      .find({ patientId: new Types.ObjectId(userId) })
      .sort({ issuedAt: -1 })
      .exec();
  }
}
