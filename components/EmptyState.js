import Link from 'next/link';
export default function EmptyState({ title, text, href, action }) {
  return (
    <div className="empty">
      <svg width="120" height="96" viewBox="0 0 120 96" fill="none" aria-hidden="true">
        <ellipse cx="60" cy="86" rx="38" ry="6" fill="#DCE8D8" />
        <path d="M24 38l36-18 36 18v30L60 84 24 68z" fill="#E8F2E4" stroke="#2E7D32" strokeWidth="3" strokeLinejoin="round" />
        <path d="M24 38l36 18 36-18M60 56v28" stroke="#2E7D32" strokeWidth="3" strokeLinejoin="round" />
        <circle cx="96" cy="22" r="6" fill="#FFC107" className="empty-dot" />
        <circle cx="20" cy="26" r="3.5" fill="#4CAF50" className="empty-dot2" />
      </svg>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {href && <Link className="btn" href={href}>{action}</Link>}
    </div>
  );
}
