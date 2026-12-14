import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { Inquiry } from '@/models/Inquiry';
import { PortfolioProject } from '@/models/PortfolioProject';
import { Service } from '@/models/Service';
import { AdminActivityLog } from '@/models/AdminActivityLog';
import { ensureDefaultContentSeeded } from '@/lib/data';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultContentSeeded();

    const [
      totalInquiries,
      newInquiries,
      inProgressInquiries,
      convertedLeads,
      closedInquiries,
      totalProjects,
      publishedProjects,
      totalServices,
      enabledServices,
      recentInquiries,
      serviceSummary,
      recentLogs,
    ] = await Promise.all([
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ status: 'New' }),
      Inquiry.countDocuments({ status: { $in: ['Contacted', 'In Discussion', 'Quoted'] } }),
      Inquiry.countDocuments({ status: 'Converted' }),
      Inquiry.countDocuments({ status: 'Closed' }),
      PortfolioProject.countDocuments(),
      PortfolioProject.countDocuments({ isPublished: true }),
      Service.countDocuments(),
      Service.countDocuments({ isEnabled: true }),
      Inquiry.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .select('inquiryId name email service budgetRange status createdAt')
        .lean(),
      Inquiry.aggregate([
        { $group: { _id: '$service', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      AdminActivityLog.find().sort({ createdAt: -1 }).limit(8).lean(),
    ]);

    return NextResponse.json({
      stats: {
        totalInquiries,
        newInquiries,
        inProgressInquiries,
        convertedLeads,
        closedInquiries,
        totalProjects,
        publishedProjects,
        totalServices,
        enabledServices,
      },
      recentInquiries,
      serviceSummary: serviceSummary.map((item) => ({
        service: item._id || 'Unspecified',
        count: item.count,
      })),
      recentLogs,
    });
  } catch (err) {
    console.error('Admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard overview.' }, { status: 500 });
  }
}
