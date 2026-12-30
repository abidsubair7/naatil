import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleHardRefresh = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // ignore cleanup errors
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100svh',
            display: 'grid',
            placeItems: 'center',
            padding: '24px',
            background: '#f7f5ef',
            color: '#124b3f',
            fontFamily: 'system-ui, sans-serif',
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: 380 }}>
            <h1 style={{ margin: '0 0 8px', fontSize: 24 }}>Naatilevide? Updated</h1>
            <p style={{ margin: '0 0 18px', fontSize: 14, color: '#4b5563', lineHeight: 1.5 }}>
              A new version of Naatilevide was just deployed. Tap below to refresh your app cleanly.
            </p>
            <button
              type="button"
              onClick={this.handleHardRefresh}
              style={{
                border: 0,
                borderRadius: 999,
                background: '#124b3f',
                color: '#fff',
                padding: '12px 22px',
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Refresh Naatilevide
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Recover automatically once if a stale cached HTML tries to load a missing chunk
window.addEventListener(
  'error',
  (event) => {
    const target = event?.target;
    if (target && (target.tagName === 'SCRIPT' || target.tagName === 'LINK')) {
      const flag = 'naatilevide-chunk-reloaded';
      if (!sessionStorage.getItem(flag)) {
        sessionStorage.setItem(flag, '1');
        if ('caches' in window) {
          caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k)))).finally(() => {
            window.location.reload();
          });
        } else {
          window.location.reload();
        }
      }
    }
  },
  true
);

// Ensure Service Worker updates immediately when a new build is deployed
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((r) => r.update().catch(() => undefined));
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>
);
