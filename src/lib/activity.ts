import { connectDB } from './db';
import { AdminActivityLog } from '@/models/AdminActivityLog';

interface LogParams {
  action: string;
  actorEmail: string;
  targetType: 'Auth' | 'Inquiry' | 'Portfolio' | 'Service' | 'Faq' | 'Settings' | 'Media';
  targetId?: string;
  details: string;
  ipAddress?: string;
}

export async function logAdminActivity(params: LogParams): Promise<void> {
  try {
    await connectDB();
    await AdminActivityLog.create({
      action: params.action,
      actorEmail: params.actorEmail,
      targetType: params.targetType,
      targetId: params.targetId,
      details: params.details,
      ipAddress: params.ipAddress,
    });
  } catch (error) {
    // Activity logging should never break primary admin operations
    console.error('Failed to write AdminActivityLog:', error);
  }
}
