import './globals.css';
export const metadata = { title: 'TicketBol', description: 'Tickets con QR' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-zinc-950 text-zinc-100">
        <div className="max-w-6xl mx-auto p-4">{children}</div>
      </body>
    </html>
  );
}
