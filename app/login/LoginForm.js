'use client';
import { useActionState } from 'react';
import { login } from './actions';
export default function LoginForm({ next = '' }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="lgx">
      <section className="lpx">
        <div className="brx"><img src="/logo-putih.png" alt="Logo Muhammadiyah" /><div><b>Aset Lazismu</b><small>PDM BANYUMAS</small></div></div>
        <div>
          <h1>Aset tercatat.<br /><em>Kondisi terpantau.</em></h1>
          <div className="ptx"><i />Kode barang otomatis dan QR siap cetak</div>
          <div className="ptx"><i />Scan di lokasi, status langsung diperbarui</div>
          <div className="ptx"><i />Laporan siap ekspor dan cetak</div>
        </div>
        <small style={{ fontWeight: 600, opacity: 0.8 }}>Sistem Inventaris Lazismu PDM Banyumas</small>
      </section>
      <section className="rpx">
        <form className="bxx" action={action}>
          <img src="/logo-hijau.png" alt="Logo" />
          <input type="hidden" name="next" value={next} />
          <h2>Masuk</h2>
          <p>Gunakan akun yang diberikan admin.</p>
          {state?.error && <div className="alert-err">{state.error}</div>}
          <label htmlFor="u">Username</label><input id="u" name="username" type="text" required />
          <label htmlFor="p">Password</label><input id="p" name="password" type="password" required />
          <button className="gox" disabled={pending}>{pending ? 'Memproses...' : 'Masuk'}</button>
        </form>
      </section>
    </div>
  );
}
