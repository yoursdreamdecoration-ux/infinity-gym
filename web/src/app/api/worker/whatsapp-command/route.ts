import { NextResponse } from 'next/server';
import { processPaymentDecision } from '@/lib/approval';

export async function POST(req: Request) {
  const secret = req.headers.get('x-worker-secret');
  if (!process.env.WORKER_API_SECRET || secret !== process.env.WORKER_API_SECRET) {
    return NextResponse.json({ error: 'Unauthorized worker' }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: 'approve' | 'reject';
    shortCode?: string;
  };

  if (!body.shortCode || (body.action !== 'approve' && body.action !== 'reject')) {
    return NextResponse.json({ error: 'Invalid command payload' }, { status: 400 });
  }

  const result = await processPaymentDecision({
    paymentIdOrShortCode: body.shortCode,
    action: body.action,
    adminUserId: null,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json(result);
}
