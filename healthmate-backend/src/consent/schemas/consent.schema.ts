import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ConsentDocument = HydratedDocument<Consent>;

export enum ConsentType {
  DATA_PROCESSING = 'DATA_PROCESSING',
  AI_ANALYSIS = 'AI_ANALYSIS',
  EMAIL_NOTIFICATIONS = 'EMAIL_NOTIFICATIONS',
  DOCTOR_SHARING = 'DOCTOR_SHARING',
}

@Schema({ timestamps: true, collection: 'consents' })
export class Consent {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ConsentType),
    required: true,
  })
  consentType!: ConsentType;

  @Prop({ required: true })
  granted!: boolean;

  @Prop({ required: true, default: '1.0' })
  version!: string;

  @Prop()
  grantedAt?: Date;

  @Prop()
  revokedAt?: Date;

  @Prop()
  ipAddress?: string;
}

export const ConsentSchema = SchemaFactory.createForClass(Consent);
ConsentSchema.index({ userId: 1, consentType: 1, createdAt: -1 });
