import { useEffect, useState } from 'react';

export default function InstallPrompt() {
  const [visible, setVisible] = useState(false);
  const [isIOSMode, setIsIOSMode] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const isIOS =
      /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isMobile =
      window.matchMedia('(max-width: 767px)').matches &&
      /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    const dismissedUntil = Number(localStorage.getItem('naatilevideInstallDismissedUntil') || 0);
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (!isMobile || isStandalone || dismissedUntil > Date.now()) return;

    if (isIOS) {
      setIsIOSMode(true);
      const t = window.setTimeout(() => setVisible(true), 1400);
      return () => window.clearTimeout(t);
    }

    let timer;
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
      timer = window.setTimeout(() => setVisible(true), 1400);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem('naatilevideInstallDismissedUntil', String(Date.now() + 7 * 24 * 60 * 60 * 1000));
    setVisible(false);
  };

  const handleAction = async () => {
    if (isIOSMode) {
      window.alert('To install Naatilevide:\n\n1. Tap the Share button in Safari.\n2. Choose “Add to Home Screen”.\n3. Tap Add.');
      return;
    }
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      // ignore
    }
    setDeferredPrompt(null);
    setVisible(false);
  };

  return (
    <aside
      className={`install-prompt${visible ? ' is-visible' : ''}`}
      id="installPrompt"
      aria-live="polite"
      aria-label="Install Naatilevide app"
    >
      <div className="install-prompt-icon" aria-hidden="true">
        <img
          src="/app-icon.svg"
          alt="Naatilevide"
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }}
        />
      </div>
      <div className="install-prompt-copy">
        <strong id="installPromptTitle">
          {isIOSMode ? 'Add Naatilevide to your Home Screen' : 'Install Naatilevide'}
        </strong>
        <span id="installPromptText">
          {isIOSMode
            ? 'Tap Share, then choose “Add to Home Screen”.'
            : 'Get a faster Kerala travel app experience.'}
        </span>
      </div>
      <button className="install-prompt-action" id="installAppButton" type="button" onClick={handleAction}>
        {isIOSMode ? 'How to install' : 'Install'}
      </button>
      <button
        className="install-prompt-close"
        id="dismissInstallButton"
        type="button"
        aria-label="Dismiss install suggestion"
        onClick={dismiss}
      >
        ×
      </button>
    </aside>
  );
}
