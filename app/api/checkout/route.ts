import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { eventId, items, holderName } = body; // items: [{sectorId, qty}]

  const adminUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const supa = createClient(adminUrl, serviceKey);

  const { data: sectors } = await supa
    .from('sectors')
    .select('id, price, event_id')
    .in('id', items.map((i: any) => i.sectorId));

  const total = items.reduce((acc: number, i: any) => {
    const s = sectors?.find((x: any) => x.id === i.sectorId);
    return acc + (s?.price || 0) * i.qty;
  }, 0);

  const { data: order, error: orderErr } = await supa
    .from('orders')
    .insert({ user_id: null, event_id: eventId, total, status: 'pending', payment_method: 'qr_manual' })
    .select('*')
    .single();
  if (orderErr) return NextResponse.json({ error: orderErr.message }, { status: 400 });

  const ticketsPayload = items.flatMap((i: any) =>
    Array.from({ length: i.qty }).map(() => ({
      order_id: order.id,
      event_id: eventId,
      sector_id: i.sectorId,
      holder_name: holderName ?? 'Invitado',
      status: 'issued'
    }))
  );

  const { data: tickets, error: tErr } = await supa
    .from('tickets')
    .insert(ticketsPayload)
    .select('id');
  if (tErr) return NextResponse.json({ error: tErr.message }, { status: 400 });

  return NextResponse.json({ orderId: order.id, tickets });
}
