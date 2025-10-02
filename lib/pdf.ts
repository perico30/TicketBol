import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function buildTicketPDF({
  qrDataUrl,
  ticketId,
  eventTitle,
  venue,
  startAt,
  holderName
}: {
  qrDataUrl: string; ticketId: string; eventTitle: string; venue?: string; startAt?: string; holderName?: string;
}) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([380, 220]);
  const { width } = page.getSize();
  const font = await pdf.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({ x: 0, y: 0, width, height: 220, color: rgb(0.06, 0.06, 0.07) });

  page.drawText('TicketBol', { x: 20, y: 190, size: 16, color: rgb(1,1,1) });
  page.drawText(eventTitle, { x: 20, y: 170, size: 12, color: rgb(1,1,1) });

  if (venue) page.drawText(`Lugar: ${venue}`, { x: 20, y: 150, size: 10, color: rgb(1,1,1) });
  if (startAt) page.drawText(`Fecha: ${startAt}`, { x: 20, y: 135, size: 10, color: rgb(1,1,1) });
  if (holderName) page.drawText(`Titular: ${holderName}`, { x: 20, y: 120, size: 10, color: rgb(1,1,1) });
  page.drawText(`ID: ${ticketId}`, { x: 20, y: 105, size: 8, color: rgb(0.8,0.8,0.8) });

  const png = await (await fetch(qrDataUrl)).arrayBuffer();
  const img = await pdf.embedPng(png);
  const size = 120;
  page.drawImage(img, { x: width - size - 20, y: 60, width: size, height: size });

  return await pdf.save();
}
