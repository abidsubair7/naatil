import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import '../styles/legal.css';

export default function LegalLayout({ title, children }) {
  useEffect(() => {
    document.title = title;
    window.scrollTo(0, 0);
  }, [title]);

  return (
    <div className="legal-page">
      <header>
        <Link className="brand" to="/" aria-label="Naatilevide home">
          <img
            src="/logo-primary.svg"
            alt="Naatilevide?"
            style={{ display: 'block', width: '210px', height: '48px', objectFit: 'contain', objectPosition: 'left center' }}
          />
        </Link>
        <Link to="/">Back to website</Link>
      </header>

      <main>
        <div className="card">
          {children}
          <Link className="back" to="/">
            ← Back to Naatilevide
          </Link>
        </div>
      </main>

      <footer style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '14px' }}>
        <Link to="/" aria-label="Naatilevide home">
          <img
            src="/logo-primary.svg"
            alt="Naatilevide?"
            style={{ display: 'block', width: '160px', height: '37px', objectFit: 'contain', objectPosition: 'left center' }}
          />
        </Link>
        <span>
          © 2026 Naatilevide. All rights reserved. · Developed by{' '}
          <a href="https://www.abidsubair.pro" target="_blank" rel="noopener noreferrer" style={{ fontWeight: 700 }}>
            Abid Subair
          </a>
        </span>
      </footer>
    </div>
  );
}
