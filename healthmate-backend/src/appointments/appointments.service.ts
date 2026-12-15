import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { UserRole } from '@healthmate/shared';
import { Model, Types } from 'mongoose';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { Doctor, DoctorDocument } from '../doctors/schemas/doctor.schema';
import {
  CreateAppointmentDto,
  UpdateAppointmentDto,
} from './dto/appointment.dto';
import {
  Appointment,
  AppointmentDocument,
  AppointmentStatus,
} from './schemas/appointment.schema';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectModel(Appointment.name)
    private readonly appointmentModel: Model<AppointmentDocument>,
    @InjectModel(Doctor.name)
    private readonly doctorModel: Model<DoctorDocument>,
    private readonly auditLogsService: AuditLogsService,
  ) {}

  async create(
    patientId: string,
    dto: CreateAppointmentDto,
    ipAddress?: string,
  ): Promise<AppointmentDocument> {
    const doctor = await this.doctorModel.findById(dto.doctorId).exec();
    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    const appointment = new this.appointmentModel({
      patientId: new Types.ObjectId(patientId),
      doctorId: doctor._id,
      hospitalId: doctor.hospitalId,
      scheduledAt: new Date(dto.scheduledAt),
      durationMinutes: dto.durationMinutes ?? 30,
      status: AppointmentStatus.SCHEDULED,
      reason: dto.reason,
    });

    const saved = await appointment.save();

    await this.auditLogsService.record({
      actorId: patientId,
      actorRole: UserRole.PATIENT,
      action: 'APPOINTMENT_CREATE',
      resourceType: 'Appointment',
      resourceId: saved._id.toString(),
      ipAddress,
    });

    return saved;
  }

  async listForUser(userId: string, role: UserRole) {
    if (role === UserRole.DOCTOR) {
      const doctor = await this.doctorModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .exec();
      if (!doctor) return [];
      return this.appointmentModel
        .find({ doctorId: doctor._id })
        .sort({ scheduledAt: 1 })
        .exec();
    }

    return this.appointmentModel
      .find({ patientId: new Types.ObjectId(userId) })
      .sort({ scheduledAt: -1 })
      .exec();
  }

  async update(
    appointmentId: string,
    userId: string,
    role: UserRole,
    dto: UpdateAppointmentDto,
  ): Promise<AppointmentDocument> {
    const appt = await this.appointmentModel.findById(appointmentId).exec();
    if (!appt) {
      throw new NotFoundException('Appointment not found');
    }

    const isOwner = appt.patientId.toString() === userId;
    let isAssignedDoctor = false;
    if (role === UserRole.DOCTOR) {
      const doctor = await this.doctorModel
        .findOne({ userId: new Types.ObjectId(userId) })
        .exec();
      isAssignedDoctor = Boolean(
        doctor && doctor._id.toString() === appt.doctorId.toString(),
      );
    }

    if (!isOwner && !isAssignedDoctor && role !== UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('You cannot modify this appointment');
    }

    if (dto.status) appt.status = dto.status;
    if (dto.notes !== undefined) appt.notes = dto.notes;
    return appt.save();
  }
}
