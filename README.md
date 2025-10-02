# TicketBol (FULL Starter)

MVP funcional con Next.js (App Router) + Supabase + emisión de tickets PDF con QR y verificador web.

## Cómo correr
1) **Supabase** → crea proyecto y pega `supabase/schema.sql` en el editor SQL.
2) Copia `.env.local.example` a `.env.local` y completa tus claves.
3) Instala dependencias: `npm i`
4) Dev server: `npm run dev` (http://localhost:3000)
5) Crea un evento y sectores desde la BD (o agrega un admin y luego UI de Admin).
6) Flujo: Home → Evento → cantidades → Checkout → Confirmar → Descargar PDFs → `/verify` para validar.

Creado: 2025-10-02T04:02:10.146357Z
