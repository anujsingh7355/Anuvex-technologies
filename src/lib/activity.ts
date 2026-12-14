import { insertActivityLogRepo } from './repo';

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
    await insertActivityLogRepo(params);
  } catch (error) {
    console.error('Failed to write activity log:', error);
  }
}
