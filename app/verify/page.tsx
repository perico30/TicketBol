'use client';
import { useEffect, useRef, useState } from 'react';

export default function Verify() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [result, setResult] = useState<string>('Aún sin escanear');

  useEffect(() => {
    (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) (videoRef.current as any).srcObject = stream;
    })();
  }, []);

  async function probar(payload: string) {
    const res = await fetch('/api/scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ payload }) });
    const json = await res.json();
    setResult(JSON.stringify(json));
  }

  return (
    <main className="space-y-4">
      <h1 className="text-2xl font-bold">Verificador TicketBol</h1>
      <video ref={videoRef} autoPlay playsInline className="w-full rounded-xl" />
      <div className="space-y-2">
        <button className="px-3 py-2 bg-red-600 rounded" onClick={() => probar('ticketbol:demo-uuid')}>
          Probar con payload demo
        </button>
        <pre className="bg-zinc-900 p-3 rounded text-sm">{result}</pre>
      </div>
    </main>
  );
}
