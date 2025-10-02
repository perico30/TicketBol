'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function Checkout() {
  const sp = useSearchParams();
  const router = useRouter();
  const eventId = sp.get('eventId') || '';
  const holderName = sp.get('holderName') || 'Invitado';

  const items = Array.from(sp.keys())
    .filter(k => k.startsWith('qty_'))
    .map(k => ({ sectorId: k.replace('qty_',''), qty: Number(sp.get(k) || 0) }))
    .filter(it => it.qty > 0);

  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<any>(null);

  async function confirmar() {
    setLoading(true);
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, items, holderName })
    });
    const json = await res.json();
    setOrder(json);
    setLoading(false);
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">Resumen</h1>
      <pre className="bg-zinc-900 p-3 rounded">{JSON.stringify({ eventId, holderName, items }, null, 2)}</pre>
      {!order ? (
        <button onClick={confirmar} disabled={loading} className="px-4 py-2 bg-red-600 rounded-xl">
          {loading ? 'Procesando...' : 'Confirmar orden (pago manual)'}
        </button>
      ) : (
        <div className="space-y-2">
          <p>Orden creada: {order.orderId}</p>
          <ul className="list-disc ml-6">
            {order.tickets?.map((t:any) => (
              <li key={t.id}><a className="underline" href={`/api/ticket/${t.id}/pdf`} target="_blank">Descargar Ticket {t.id}</a></li>
            ))}
          </ul>
        </div>
      )}
      <button className="px-3 py-2 bg-zinc-800 rounded" onClick={() => router.push('/')}>Volver</button>
    </main>
  );
}
