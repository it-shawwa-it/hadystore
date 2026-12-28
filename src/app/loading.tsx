export default function LoadingPage() {
  return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div className="skeleton" style={{ height: 300, marginBottom: 20 }} />
      <div className="product-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 300 }} />
        ))}
      </div>
    </div>
  );
}
