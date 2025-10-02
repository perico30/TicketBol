import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const { payload, scannerId } = await req.json();
  const match = /^ticketbol:(.+)$/.exec(payload);
  if (!match) return NextResponse.json({ ok: false, reason: 'invalid' }, { status: 400 });

  const ticketId = match[1];
  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: t } = await supa.from('tickets').select('*').eq('id', ticketId).single();
  if (!t) return NextResponse.json({ ok: false, reason: 'invalid' }, { status: 404 });
  if (t.status === 'canceled') {
    await supa.from('scans').insert({ ticket_id: ticketId, scanner_id: scannerId, result: 'canceled' });
    return NextResponse.json({ ok: false, reason: 'canceled' }, { status: 400 });
  }
  if (t.status === 'redeemed') {
    await supa.from('scans').insert({ ticket_id: ticketId, scanner_id: scannerId, result: 'already_redeemed' });
    return NextResponse.json({ ok: false, reason: 'already_redeemed' }, { status: 400 });
  }

  await supa.from('tickets').update({ status: 'redeemed', redeemed_at: new Date().toISOString() }).eq('id', ticketId);
  await supa.from('scans').insert({ ticket_id: ticketId, scanner_id: scannerId, result: 'success' });
  return NextResponse.json({ ok: true });
}
