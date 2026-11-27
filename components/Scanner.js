'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
export default function Scanner() {
  const router = useRouter();
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => () => { ref.current?.isScanning && ref.current.stop().catch(() => {}); }, []);
  async function start() {
    setErr('');
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const sc = new Html5Qrcode('qr-reader');
      ref.current = sc;
      await sc.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } },
        (text) => { sc.stop().catch(() => {}); setOn(false); router.push('/scan-barang?kode=' + encodeURIComponent(text)); }, () => {});
      setOn(true);
    } catch { setErr('Kamera tidak bisa dibuka. Izinkan akses kamera (butuh HTTPS atau localhost), atau pakai input manual.'); }
  }
  async function stop() { await ref.current?.stop().catch(() => {}); setOn(false); }
  return (
    <div>
      <div id="qr-reader" className="qr-box" />
      {err && <div className="alert-err" style={{ marginBottom: 12 }}>{err}</div>}
      <button type="button" className="btn" onClick={on ? stop : start}>{on ? 'Hentikan Kamera' : 'Mulai Scan'}</button>
    </div>
  );
}
