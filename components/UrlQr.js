'use client';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
export default function UrlQr({ path, size = 110 }) {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(window.location.origin + path, { width: 260, margin: 1 }).then(setSrc); }, [path]);
  return src ? <img src={src} alt="QR ruangan" width={size} height={size} /> : <div style={{ width: size, height: size, background: '#E4ECE0' }} />;
}
