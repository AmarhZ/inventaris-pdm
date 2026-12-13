export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Memuat">
      <div className="sk" style={{ height: 44, width: 260, marginBottom: 22 }} />
      <div className="st">{[0, 1, 2, 3].map((i) => <div key={i} className="sk" style={{ height: 88 }} />)}</div>
      <div className="sk" style={{ height: 300 }} />
    </div>
  );
}
