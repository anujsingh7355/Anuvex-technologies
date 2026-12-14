import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAdminActivityLog extends Document {
  action: string;
  actorEmail: string;
  targetType: 'Auth' | 'Inquiry' | 'Portfolio' | 'Service' | 'Faq' | 'Settings' | 'Media';
  targetId?: string;
  details: string;
  ipAddress?: string;
  createdAt: Date;
}

const AdminActivityLogSchema = new Schema<IAdminActivityLog>(
  {
    action: { type: String, required: true, trim: true, index: true },
    actorEmail: { type: String, required: true, trim: true },
    targetType: {
      type: String,
      enum: ['Auth', 'Inquiry', 'Portfolio', 'Service', 'Faq', 'Settings', 'Media'],
      required: true,
      index: true,
    },
    targetId: { type: String, trim: true },
    details: { type: String, required: true, trim: true, maxlength: 1000 },
    ipAddress: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

AdminActivityLogSchema.index({ createdAt: -1 });

export const AdminActivityLog: Model<IAdminActivityLog> =
  mongoose.models.AdminActivityLog ||
  mongoose.model<IAdminActivityLog>('AdminActivityLog', AdminActivityLogSchema);
