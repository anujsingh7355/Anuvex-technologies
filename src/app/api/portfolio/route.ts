import { NextRequest, NextResponse } from 'next/server';
import { getPublicPortfolioProjects } from '@/lib/data';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category') || undefined;
  const featuredOnly = request.nextUrl.searchParams.get('featured') === 'true';

  const projects = await getPublicPortfolioProjects({ category, featuredOnly });
  return NextResponse.json({ projects });
}
