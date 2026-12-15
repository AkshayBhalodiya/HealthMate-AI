import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { FindingStatus } from '@healthmate/shared';

export type LabResultDocument = HydratedDocument<LabResult>;

@Schema({ timestamps: true, collection: 'labResults' })
export class LabResult {
  @Prop({ type: Types.ObjectId, ref: 'Report', required: true })
  reportId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  parameterName!: string;

  @Prop({ required: true, lowercase: true, trim: true })
  normalizedParameter!: string;

  @Prop({ required: true, trim: true })
  observedValue!: string;

  @Prop()
  numericValue?: number;

  @Prop({ trim: true, default: '' })
  unit!: string;

  @Prop({ trim: true, default: '' })
  referenceRange!: string;

  @Prop()
  refLow?: number;

  @Prop()
  refHigh?: number;

  @Prop({
    type: String,
    enum: Object.values(FindingStatus),
    default: FindingStatus.UNKNOWN,
  })
  status!: FindingStatus;

  @Prop({ trim: true })
  labFlag?: string;

  @Prop({ min: 1, default: 1 })
  sourcePage!: number;

  @Prop()
  testDate?: Date;
}

export const LabResultSchema = SchemaFactory.createForClass(LabResult);
LabResultSchema.index({ reportId: 1 });
LabResultSchema.index({ patientId: 1, normalizedParameter: 1, testDate: -1 });
