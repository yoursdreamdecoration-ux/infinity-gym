import { NextResponse } from 'next/server';
import { getLandingConfig } from '@/lib/landing-server';

export async function GET() {
  const config = await getLandingConfig();
  return NextResponse.json({ config });
}
