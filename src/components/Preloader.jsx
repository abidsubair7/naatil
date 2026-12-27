import { useEffect, useState } from 'react';

export default function Preloader() {
  const [hidden, setHidden] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setHidden(true);
    }, 1500);
    const t2 = setTimeout(() => {
      setRemoved(true);
    }, 2150);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (removed) return null;

  return (
    <div
      id="sitePreloader"
      className={`site-preloader${hidden ? ' is-hidden' : ''}`}
      aria-label="Loading Naatilevide"
      role="status"
    >
      <div className="preloader-content">
        <img className="preloader-logo" src="/logo-primary.svg" alt="Naatilevide?" />
        <div className="preloader-progress">
          <span />
        </div>
        <p>Discovering Kerala for you</p>
      </div>
    </div>
  );
}
