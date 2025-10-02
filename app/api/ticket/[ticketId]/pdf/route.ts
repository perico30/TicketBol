import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createQR } from '@/lib/qr';
import { buildTicketPDF } from '@/lib/pdf';

export async function GET(_: NextRequest, { params }: { params: { ticketId: string } }) {
  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: t } = await supa.from('tickets').select('id, status, event_id, holder_name').eq('id', params.ticketId).single();
  if (!t) return new NextResponse('Not found', { status: 404 });

  const qrPayload = `ticketbol:${t.id}`;
  const qr = await createQR(qrPayload);

  const { data: ev } = await supa.from('events').select('title, venue, start_at').eq('id', t.event_id).single();
  const pdfBytes = await buildTicketPDF({
    qrDataUrl: qr,
    ticketId: t.id,
    eventTitle: ev?.title || 'Evento',
    venue: ev?.venue || '',
    startAt: ev?.start_at || '',
    holderName: t.holder_name || ''
  });

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="ticket-${t.id}.pdf"` }
  });
}
