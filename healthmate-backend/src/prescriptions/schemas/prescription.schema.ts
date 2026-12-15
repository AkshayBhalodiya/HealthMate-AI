import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type PrescriptionDocument = HydratedDocument<Prescription>;

@Schema({ _id: false })
export class MedicationItem {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, trim: true })
  dosage!: string;

  @Prop({ required: true, trim: true })
  frequency!: string;

  @Prop({ required: true, trim: true })
  duration!: string;

  @Prop({ trim: true })
  instructions?: string;
}

@Schema({ timestamps: true, collection: 'prescriptions' })
export class Prescription {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Doctor', required: true })
  doctorId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Appointment' })
  appointmentId?: Types.ObjectId;

  @Prop({ type: [MedicationItem], default: [] })
  medications!: MedicationItem[];

  @Prop({ trim: true })
  diagnosisNotes?: string;

  @Prop({ default: Date.now })
  issuedAt!: Date;
}

export const PrescriptionSchema = SchemaFactory.createForClass(Prescription);
PrescriptionSchema.index({ patientId: 1, issuedAt: -1 });
PrescriptionSchema.index({ doctorId: 1, issuedAt: -1 });
