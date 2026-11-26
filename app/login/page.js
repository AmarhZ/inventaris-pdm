'use client';
import { useActionState } from 'react';
import { login } from './actions';
export default function LoginPage() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div className="lg">
      <section className="lp">
        <div>
          <img src="/logo-putih.png" alt="Logo Muhammadiyah" style={{ width: 72, marginBottom: 20 }} />
          <div className="chip" />
          <h1>Kelola aset organisasi dengan rapi.</h1>
          <p>Sistem inventaris Lazismu PDM Banyumas: catat, pindai QR, dan laporkan kondisi barang dalam satu tempat.</p>
        </div>
        <small>Lazismu PDM Banyumas</small>
      </section>
      <section className="rp">
        <form className="fm" action={action}>
          <img src="/logo-hijau.png" alt="Logo" style={{ width: 56, marginBottom: 16 }} />
          <h2>Masuk</h2>
          <p style={{ color: '#5c6b5c', margin: 0 }}>Gunakan akun yang diberikan admin.</p>
          {state?.error && <div className="alert-err">{state.error}</div>}
          <label htmlFor="u">Username</label><input id="u" name="username" type="text" required />
          <label htmlFor="p">Password</label><input id="p" name="password" type="password" required />
          <button className="btn" disabled={pending} style={{ width: '100%', marginTop: 24, padding: 14, fontSize: 15, cursor: 'pointer' }}>
            {pending ? 'Memproses...' : 'Masuk'}
          </button>
        </form>
      </section>
    </div>
  );
}
