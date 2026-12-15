import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { ReportStatus, ReportType } from '@healthmate/shared';

export type ReportDocument = HydratedDocument<Report>;

@Schema({ timestamps: true, collection: 'reports' })
export class Report {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  patientId!: Types.ObjectId;

  @Prop({ required: true, trim: true })
  originalFileName!: string;

  @Prop({ required: true })
  mimeType!: string;

  @Prop({ required: true, min: 1 })
  sizeBytes!: number;

  @Prop({ required: true })
  checksumSha256!: string;

  @Prop({ required: true })
  storageKey!: string;

  @Prop({
    type: String,
    enum: Object.values(ReportType),
    default: ReportType.OTHER,
  })
  reportType!: ReportType;

  @Prop()
  reportDate?: Date;

  @Prop({ trim: true })
  labName?: string;

  @Prop({
    type: String,
    enum: Object.values(ReportStatus),
    default: ReportStatus.UPLOADED,
  })
  status!: ReportStatus;

  @Prop()
  processingError?: string;

  @Prop({ min: 0, max: 1 })
  ocrConfidence?: number;

  @Prop()
  extractedTextPreview?: string;

  @Prop({ min: 1 })
  pageCount?: number;

  @Prop({ type: Types.ObjectId, ref: 'AiAnalysis' })
  latestAnalysisId?: Types.ObjectId;

  @Prop()
  deletedAt?: Date;
}

export const ReportSchema = SchemaFactory.createForClass(Report);
ReportSchema.index({ patientId: 1, createdAt: -1 });
ReportSchema.index({ patientId: 1, checksumSha256: 1 });
ReportSchema.index({ status: 1 });
