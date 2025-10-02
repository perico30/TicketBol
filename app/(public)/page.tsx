import { createClient } from '@supabase/supabase-js';

export default async function Home() {
  const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!);
  const { data: events } = await supa.from('events').select('*').eq('status','published').order('start_at', { ascending: true });
  return (
    <main>
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2">
        <img src="/logo-ticketbol.svg" alt="TicketBol" className="h-6" /> TicketBol
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {events?.map((ev) => (
          <a key={ev.id} href={`/evento/${ev.slug}`} className="rounded-2xl bg-zinc-900 hover:bg-zinc-800 overflow-hidden">
            {ev.banner_url && <img src={ev.banner_url} alt={ev.title} className="w-full h-48 object-cover" />}
            <div className="p-4">
              <h3 className="text-lg font-semibold">{ev.title}</h3>
              <p className="text-zinc-400 text-sm">{new Date(ev.start_at).toLocaleString()}</p>
            </div>
          </a>
        )) || <p>No hay eventos.</p>}
      </div>
    </main>
  );
}
