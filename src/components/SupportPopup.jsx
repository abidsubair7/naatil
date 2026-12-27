import { useEffect, useState } from 'react';

export default function SupportPopup() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), 4200);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setShow(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return (
    <div
      className={`support-popup${show ? ' show' : ''}`}
      id="supportPopup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="supportPopupTitle"
      onClick={(e) => {
        if (e.target.id === 'supportPopup') setShow(false);
      }}
    >
      <div className="support-popup-card">
        <button
          className="support-popup-close"
          id="supportPopupClose"
          type="button"
          aria-label="Close support message"
          onClick={() => setShow(false)}
        >
          ×
        </button>
        <img
          src="/logo-reversed.svg"
          alt="Naatilevide?"
          style={{
            display: 'block',
            width: '168px',
            height: '38px',
            objectFit: 'contain',
            objectPosition: 'left center',
            borderRadius: '8px',
            marginBottom: '14px',
          }}
        />
        <span className="support-popup-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M5 8h12v5a6 6 0 0 1-6 6h0a6 6 0 0 1-6-6V8Zm12 1h1a3 3 0 0 1 0 6h-1.5M3 21h16M8 4c0-1 1-1 1-2M12 4c0-1 1-1 1-2" />
          </svg>
        </span>
        <span className="support-popup-badge">Keep Kerala explorable</span>
        <h2 id="supportPopupTitle">
          Help Naatilevide <span>grow?</span>
        </h2>
        <p>
          Naatilevide helps travellers discover Kerala’s hidden places, waterfalls, hill stations and unforgettable
          experiences. Your small support keeps this guide fresh, useful and online.
        </p>
        <div className="support-popup-tags">
          <span> Discover</span>
          <span> Explore</span>
          <span> Support</span>
        </div>
        <div className="support-popup-actions">
          <a
            className="support-popup-link"
            href="https://buymeacoffee.com/abidsubair"
            target="_blank"
            rel="noopener"
          >
            Buy us a chai ↗
          </a>
          <span className="support-popup-note">Every chai helps the journey.</span>
        </div>
      </div>
    </div>
  );
}
