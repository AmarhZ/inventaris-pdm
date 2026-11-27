'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
export default function QrCode({ kode, nama }) {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(JSON.stringify({ kode }), { width: 320, margin: 2 }).then(setSrc); }, [kode]);
  return (
    <div style={{ textAlign: 'center' }}>
      {src ? <img src={src} alt={`QR ${kode}`} style={{ width: 180, height: 180 }} /> : <div style={{ height: 180 }} />}
      <p style={{ margin: '8px 0 14px', fontSize: 13, color: '#5c6b5c' }}>{kode}</p>
      {src && <a className="btn" href={src} download={`QR_${kode}.png`}>Unduh QR</a>}
    </div>
  );
}
