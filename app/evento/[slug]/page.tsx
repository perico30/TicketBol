import { createClient } from '@supabase/supabase-js';

export default async function Evento({ params }: { params: { slug: string } }) {
  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: ev } = await supa.from('events').select('*').eq('slug', params.slug).single();
  const { data: sectors } = await supa.from('sectors').select('*').eq('event_id', ev?.id);

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">{ev?.title}</h1>
      {ev?.banner_url && <img src={ev.banner_url} alt={ev.title} className="w-full rounded-xl" />}
      <form action="/checkout" method="GET" className="space-y-3">
        <input type="hidden" name="eventId" value={ev?.id || ''} />
        <div className="space-y-2">
          {(sectors || []).map((s:any) => (
            <div key={s.id} className="flex items-center gap-3">
              <label className="flex-1">{s.name} — Bs {Number(s.price).toFixed(2)}</label>
              <input className="w-20 bg-zinc-800 rounded px-2 py-1" type="number" min="0" name={`qty_${s.id}`} defaultValue={0} />
            </div>
          ))}
        </div>
        <input name="holderName" placeholder="Nombre del titular" className="w-full bg-zinc-800 rounded px-3 py-2" />
        <button className="px-4 py-2 bg-red-600 rounded-xl">Continuar</button>
      </form>
    </main>
  );
}
