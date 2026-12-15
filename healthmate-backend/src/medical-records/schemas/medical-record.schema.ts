import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type MedicalRecordDocument = HydratedDocument<MedicalRecord>;

export enum MedicalRecordType {
  LAB_REPORT = 'LAB_REPORT',
  PRESCRIPTION = 'PRESCRIPTION',
  CLINICAL_NOTE = 'CLINICAL_NOTE',
  IMAGING = 'IMAGING',
}

@Schema({ timestamps: true, collection: 'medicalRecords' })
export class MedicalRecord {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(MedicalRecordType),
    required: true,
  })
  recordType!: MedicalRecordType;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  recordDate!: Date;

  @Prop({ type: Types.ObjectId, ref: 'Report' })
  reportId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Doctor' })
  doctorId?: Types.ObjectId;

  @Prop({ trim: true })
  summary?: string;
}

export const MedicalRecordSchema = SchemaFactory.createForClass(MedicalRecord);
MedicalRecordSchema.index({ patientId: 1, recordDate: -1 });
