import QRCode from 'qrcode';

export async function createQR(payload: string) {
  return await QRCode.toDataURL(payload, { margin: 1, scale: 6 });
}
