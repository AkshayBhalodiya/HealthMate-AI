import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type HospitalDocument = HydratedDocument<Hospital>;

@Schema({ timestamps: true, collection: 'hospitals' })
export class Hospital {
  @Prop({ required: true, trim: true })
  name!: string;

  @Prop({ required: true, unique: true, trim: true })
  registrationNumber!: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({ trim: true })
  city?: string;

  @Prop({ trim: true })
  state?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ lowercase: true, trim: true })
  email?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  adminUserId?: Types.ObjectId;

  @Prop({ default: true })
  isActive!: boolean;
}

export const HospitalSchema = SchemaFactory.createForClass(Hospital);
HospitalSchema.index({ isActive: 1 });
