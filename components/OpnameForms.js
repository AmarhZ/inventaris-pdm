'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { catatScan } from '@/app/(app)/opname/actions';
const Msg = ({ r }) => !r ? null : r.error ? <div className="alert-err" style={{ marginBottom: 12 }}>{r.error}</div> : <div className={r.tipe === 'ok' ? 'alert-ok' : r.tipe === 'warn' ? 'note' : 'alert-err'} style={{ marginBottom: 12 }}>{r.msg}</div>;
export function MulaiForm({ action, lokasi }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa}>
      <Msg r={st} />
      <div className="fg"><label>Nama Sesi *</label><input name="nama" required placeholder="mis. Opname Semester Genap 2026" /></div>
      <div className="fg"><label>Lokasi</label><select name="lokasi_id" defaultValue=""><option value="">Semua lokasi</option>{lokasi.map((l) => <option key={l.id} value={l.id}>{l.nama}</option>)}</select></div>
      <button className="btn" disabled={p}>{p ? 'Membuat...' : 'Mulai Opname'}</button>
    </form>
  );
}
export function ManualScan({ action }) {
  const [st, fa, p] = useActionState(action, null);
  return (
    <form action={fa} key={st?.msg || 'm'}>
      <Msg r={st} />
      <div style={{ display: 'flex', gap: 10 }}>
        <input name="kode" required placeholder="Ketik kode barang, mis. PDM-0001" style={{ flex: 1, padding: '11px 12px', border: '2px solid #8fa889', borderRadius: 6, font: 'inherit', fontWeight: 600 }} autoComplete="off" />
        <button className="btn" disabled={p}>Tandai</button>
      </div>
    </form>
  );
}
export function CameraScan({ opnameId }) {
  const router = useRouter();
  const ref = useRef(null), last = useRef({ t: '', at: 0 });
  const [on, setOn] = useState(false), [err, setErr] = useState(''), [feed, setFeed] = useState([]);
  useEffect(() => () => { ref.current?.isScanning && ref.current.stop().catch(() => {}); }, []);
  async function start() {
    setErr('');
    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const sc = new Html5Qrcode('opname-reader'); ref.current = sc;
      await sc.start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 240, height: 240 } }, async (text) => {
        const now = Date.now();
        if (last.current.t === text && now - last.current.at < 3500) return;
        last.current = { t: text, at: now };
        const r = await catatScan(opnameId, text);
        navigator.vibrate?.(r.tipe === 'ok' ? 40 : [60, 40, 60]);
        setFeed((f) => [{ ...r, k: now }, ...f].slice(0, 6));
        router.refresh();
      }, () => {});
      setOn(true);
    } catch { setErr('Kamera tidak bisa dibuka. Izinkan akses kamera (butuh HTTPS atau localhost), atau pakai input manual.'); }
  }
  async function stop() { await ref.current?.stop().catch(() => {}); setOn(false); }
  return (
    <div>
      <div id="opname-reader" className="qr-box" />
      {err && <div className="alert-err" style={{ marginBottom: 12 }}>{err}</div>}
      <button type="button" className="btn" onClick={on ? stop : start}>{on ? 'Hentikan Kamera' : 'Mulai Scan'}</button>
      <div className="feed">{feed.map((f) => <div key={f.k} className={f.tipe === 'ok' ? 'alert-ok' : f.tipe === 'warn' ? 'note' : 'alert-err'}>{f.msg}</div>)}</div>
    </div>
  );
}
