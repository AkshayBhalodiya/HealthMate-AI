import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type ShareDocument = HydratedDocument<Share>;

export enum ShareRecipientType {
  DOCTOR = 'DOCTOR',
  FAMILY = 'FAMILY',
  EXTERNAL = 'EXTERNAL',
}

@Schema({ _id: false })
export class ShareAccessEntry {
  @Prop({ default: Date.now })
  accessedAt!: Date;

  @Prop()
  ipAddress?: string;

  @Prop()
  userAgent?: string;
}

@Schema({ timestamps: true, collection: 'shares' })
export class Share {
  @Prop({ type: Types.ObjectId, ref: 'Report', required: true })
  reportId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: Object.values(ShareRecipientType),
    required: true,
  })
  recipientType!: ShareRecipientType;

  @Prop({ lowercase: true, trim: true })
  recipientEmail?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  recipientUserId?: Types.ObjectId;

  @Prop({ required: true, unique: true })
  tokenHash!: string;

  @Prop({ default: false })
  canDownload!: boolean;

  @Prop({ select: false })
  passwordHash?: string;

  @Prop({ required: true })
  expiresAt!: Date;

  @Prop()
  revokedAt?: Date;

  @Prop({ default: 0 })
  accessCount!: number;

  @Prop()
  lastAccessedAt?: Date;

  @Prop({ type: [ShareAccessEntry], default: [] })
  accessHistory!: ShareAccessEntry[];
}

export const ShareSchema = SchemaFactory.createForClass(Share);
ShareSchema.index({ patientId: 1, createdAt: -1 });
ShareSchema.index({ expiresAt: 1 });
