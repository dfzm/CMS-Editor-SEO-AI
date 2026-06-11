import Link from 'next/link';

export default function Home() {
  return (
    <main style={{ padding: '2rem', textAlign: 'center' }}>
      <h1>Framework Corporate Website</h1>
      <p>The public site is currently under development (Phase 4).</p>
      <div style={{ marginTop: '2rem' }}>
        <Link href="/cms" style={{ background: '#000', color: '#fff', padding: '0.8rem 1.5rem', borderRadius: '4px', textDecoration: 'none', fontWeight: 'bold' }}>
          Go to Internal CMS
        </Link>
      </div>
    </main>
  );
}
