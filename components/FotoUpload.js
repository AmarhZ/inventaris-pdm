'use client';
import { useActionState, useRef, useState } from 'react';
// Foto diperkecil di browser (maks 1600 px, JPEG) agar cepat diunggah dan tidak melewati batas ukuran Vercel.
async function perkecil(file, sisi = 1600, mutu = 0.82) {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  try {
    const bmp = await createImageBitmap(file), k = Math.min(1, sisi / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
    c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', mutu));
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
  } catch { return file; }
}
export default function FotoUpload({ action }) {
  const [st, fa, p] = useActionState(action, null);
  const ref = useRef(null), [info, setInfo] = useState('');
  async function pilih(e) {
    const f = e.target.files?.[0]; if (!f) return;
    const k = await perkecil(f);
    if (k !== f) { const dt = new DataTransfer(); dt.items.add(k); ref.current.files = dt.files; }
    setInfo(`${k.name} · ${Math.round(k.size / 1024)} KB`);
  }
  return (
    <form action={fa} key={st?.ok || 'f'}>
      {st?.error && <div className="alert-err" style={{ marginBottom: 10 }}>{st.error}</div>}
      {st?.ok && <div className="alert-ok">{st.ok}</div>}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <input ref={ref} type="file" name="foto" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={pilih} required style={{ flex: 1, minWidth: 200 }} />
        <button className="btn" disabled={p}>{p ? 'Mengunggah...' : 'Unggah Foto'}</button>
      </div>
      {info && <small style={{ color: '#5c6b5c', fontWeight: 600 }}>{info}</small>}
    </form>
  );
}
