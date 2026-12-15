import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SupportedLanguage } from '@healthmate/shared';

export type ConversationDocument = HydratedDocument<Conversation>;

@Schema({ _id: false })
export class ConversationMessage {
  @Prop({ enum: ['user', 'assistant', 'system'], required: true })
  role!: 'user' | 'assistant' | 'system';

  @Prop({ required: true })
  content!: string;

  @Prop({ default: Date.now })
  createdAt!: Date;

  @Prop({ default: false })
  safetyFlagged!: boolean;
}

@Schema({ timestamps: true, collection: 'conversations' })
export class Conversation {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  patientId!: Types.ObjectId;

  @Prop({ required: true, trim: true, default: 'Health Assistant Chat' })
  title!: string;

  @Prop({
    type: String,
    enum: Object.values(SupportedLanguage),
    default: SupportedLanguage.EN,
  })
  language!: SupportedLanguage;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Report' }], default: [] })
  authorizedReportIds!: Types.ObjectId[];

  @Prop({ type: [ConversationMessage], default: [] })
  messages!: ConversationMessage[];

  @Prop({ default: false })
  isArchived!: boolean;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
ConversationSchema.index({ patientId: 1, updatedAt: -1 });
