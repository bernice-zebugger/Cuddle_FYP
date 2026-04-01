import Link from 'next/link'

export default function Home() {
  return (
    <div className="dynamic-bg" style={{ minHeight: '100vh', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="dynamic-card animated-drift welcome-banner" style={{ borderRadius: '2rem', padding: '3rem', maxWidth: '600px', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'serif', fontSize: '3rem', color: '#800020', marginBottom: '1rem' }}>The Regency Poetry Society</h1>
        <p style={{ marginBottom: '2rem', color: '#666' }}>Dearest Reader, welcome to our literary circle.</p>
        <Link href="/auth/signin" style={{ display: 'inline-block', padding: '1rem 2rem', background: '#800020', color: 'white', borderRadius: '2rem', textDecoration: 'none', marginRight: '1rem' }}>Enter Salon</Link>
        <Link href="/browse" style={{ display: 'inline-block', padding: '1rem 2rem', border: '2px solid #d4af37', color: '#800020', borderRadius: '2rem', textDecoration: 'none' }}>Browse</Link>
      </div>
    </div>
  )
}