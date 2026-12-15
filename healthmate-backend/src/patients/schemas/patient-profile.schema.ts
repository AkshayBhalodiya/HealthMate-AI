import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { SupportedLanguage } from '@healthmate/shared';

export type PatientProfileDocument = HydratedDocument<PatientProfile>;

@Schema({ _id: false })
export class EmergencyContact {
  @Prop({ trim: true })
  name?: string;

  @Prop({ trim: true })
  relationship?: string;

  @Prop({ trim: true })
  phone?: string;
}

@Schema({ timestamps: true, collection: 'patientProfiles' })
export class PatientProfile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId!: Types.ObjectId;

  @Prop()
  dateOfBirth?: Date;

  @Prop({ trim: true })
  gender?: string;

  @Prop({ min: 30, max: 300 })
  heightCm?: number;

  @Prop({ min: 1, max: 500 })
  weightKg?: number;

  @Prop({
    type: String,
    enum: Object.values(SupportedLanguage),
    default: SupportedLanguage.EN,
  })
  preferredLanguage!: SupportedLanguage;

  @Prop({ type: EmergencyContact })
  emergencyContact?: EmergencyContact;

  @Prop({ type: [String], default: [] })
  medicalHistory!: string[];

  @Prop({ type: [String], default: [] })
  allergies!: string[];

  @Prop({ type: [String], default: [] })
  currentMedications!: string[];

  @Prop({ default: 0, min: 0, max: 100 })
  profileCompletionPercent!: number;
}

export const PatientProfileSchema =
  SchemaFactory.createForClass(PatientProfile);
