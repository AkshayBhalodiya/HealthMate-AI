import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { FindingStatus, SupportedLanguage } from '@healthmate/shared';

export type AiAnalysisDocument = HydratedDocument<AiAnalysis>;

@Schema({ _id: false })
export class AiFindingItem {
  @Prop({ required: true })
  parameter!: string;

  @Prop({ required: true })
  observedValue!: string;

  @Prop({ default: '' })
  unit!: string;

  @Prop({ default: '' })
  referenceRange!: string;

  @Prop({
    type: String,
    enum: Object.values(FindingStatus),
    default: FindingStatus.UNKNOWN,
  })
  status!: FindingStatus;

  @Prop({ required: true })
  explanation!: string;

  @Prop({ enum: ['high', 'medium', 'low'], default: 'medium' })
  confidence!: 'high' | 'medium' | 'low';

  @Prop({ min: 1, default: 1 })
  sourcePage!: number;
}

@Schema({ timestamps: true, collection: 'aiAnalyses' })
export class AiAnalysis {
  @Prop({ type: Types.ObjectId, ref: 'Report', required: true })
  reportId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({ required: true, min: 1, default: 1 })
  version!: number;

  @Prop({
    type: String,
    enum: Object.values(SupportedLanguage),
    default: SupportedLanguage.EN,
  })
  language!: SupportedLanguage;

  @Prop({ required: true })
  promptVersion!: string;

  @Prop({ required: true })
  modelName!: string;

  @Prop({ required: true })
  reportSummary!: string;

  @Prop({ type: [AiFindingItem], default: [] })
  findings!: AiFindingItem[];

  @Prop({ type: [String], default: [] })
  importantObservations!: string[];

  @Prop({ type: [String], default: [] })
  doctorDiscussionPoints!: string[];

  @Prop({ type: [String], default: [] })
  nutritionGuidance!: string[];

  @Prop({ type: [String], default: [] })
  generalLifestyleGuidance!: string[];

  @Prop({ type: [String], default: [] })
  limitations!: string[];

  @Prop({ default: false })
  requiresManualReview!: boolean;

  @Prop({ type: Types.ObjectId, ref: 'Doctor' })
  reviewedByDoctorId?: Types.ObjectId;
}

export const AiAnalysisSchema = SchemaFactory.createForClass(AiAnalysis);
AiAnalysisSchema.index({ reportId: 1, version: -1, language: 1 });
AiAnalysisSchema.index({ patientId: 1, createdAt: -1 });
