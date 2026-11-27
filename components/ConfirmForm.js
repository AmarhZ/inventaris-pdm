'use client';
export default function ConfirmForm({ action, message, className = 'btn o', children }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(message)) e.preventDefault(); }} style={{ display: 'inline' }}>
      <button type="submit" className={className} style={{ cursor: 'pointer' }}>{children}</button>
    </form>
  );
}
