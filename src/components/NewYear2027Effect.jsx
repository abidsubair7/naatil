import { useEffect, useRef, useState } from 'react';

const COLORS = ['#FFC400', '#FF7548', '#2DD4BF', '#7DD3F7', '#F5A5D0', '#FFF7E6'];

function getCountdownText() {
  const now = new Date();
  const target = new Date(2027, 0, 1, 0, 0, 0);
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) return 'WELCOME 2027 · KERALA';
  const totalSec = Math.floor(diffMs / 1000);
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)} to 2027`;
}

export default function NewYear2027Effect() {
  const canvasRef = useRef(null);
  const [burstKey, setBurstKey] = useState(1);
  const [showBanner, setShowBanner] = useState(true);
  const [showBig2027, setShowBig2027] = useState(true);
  const [active, setActive] = useState(true);
  const [countdown, setCountdown] = useState(getCountdownText);

  useEffect(() => {
    const timer = setInterval(() => setCountdown(getCountdownText()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setActive(false);
      setShowBig2027(false);
      return;
    }

    setActive(true);
    setShowBig2027(true);
    const bigTimer = setTimeout(() => setShowBig2027(false), 3600);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets = [];
    const particles = [];
    const lanterns = Array.from({ length: 8 }).map((_, i) => ({
      x: (window.innerWidth / 9) * (i + 1) + (Math.random() - 0.5) * 40,
      y: window.innerHeight + 25 + i * 32,
      vy: 0.72 + Math.random() * 0.52,
      swayPhase: Math.random() * Math.PI * 2,
      size: 10 + Math.random() * 6,
      alpha: 0.82,
    }));

    const explode = (cx, cy, count = 56) => {
      const baseColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      const ringColor = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const outer = i % 2 === 0;
        const speed = outer ? 3.2 + Math.random() * 5.2 : 1.6 + Math.random() * 2.8;
        particles.push({
          x: cx,
          y: cy,
          px: cx,
          py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          size: outer ? 2.4 + Math.random() * 2.2 : 1.8 + Math.random() * 1.6,
          color: outer ? baseColor : ringColor,
          alpha: 1,
          decay: 0.009 + Math.random() * 0.009,
          isStar: i % 6 === 0,
        });
      }
    };

    const launchRocket = (txRatio, tyRatio) => {
      const sx = window.innerWidth * (txRatio + (Math.random() - 0.5) * 0.08);
      const sy = window.innerHeight * 0.94;
      const ty = window.innerHeight * tyRatio;
      rockets.push({
        x: sx,
        y: sy,
        px: sx,
        py: sy,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -11 - Math.random() * 3.5,
        targetY: ty,
        color: '#FFC400',
      });
    };

    // Staged rocket launches + immediate center burst
    explode(window.innerWidth * 0.5, window.innerHeight * 0.22, 62);
    const timers = [
      setTimeout(() => launchRocket(0.24, 0.24), 120),
      setTimeout(() => launchRocket(0.76, 0.2), 380),
      setTimeout(() => launchRocket(0.5, 0.16), 760),
      setTimeout(() => launchRocket(0.32, 0.28), 1280),
      setTimeout(() => launchRocket(0.68, 0.26), 1700),
      setTimeout(() => launchRocket(0.48, 0.21), 2250),
    ];

    const endTimer = setTimeout(() => {
      setActive(false);
    }, 7600);

    let frame = 0;
    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Floating warm Kerala sky-lanterns
      lanterns.forEach((l) => {
        l.y -= l.vy;
        l.x += Math.sin(frame * 0.025 + l.swayPhase) * 0.48;
        if (l.y < -40) return;
        ctx.save();
        ctx.globalAlpha = l.alpha;
        const glow = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.1);
        glow.addColorStop(0, 'rgba(255, 224, 102, 0.96)');
        glow.addColorStop(0.5, 'rgba(255, 117, 72, 0.46)');
        glow.addColorStop(1, 'rgba(255, 117, 72, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FF9F43';
        ctx.beginPath();
        ctx.roundRect(l.x - l.size * 0.42, l.y - l.size * 0.56, l.size * 0.84, l.size * 1.06, 4);
        ctx.fill();
        ctx.restore();
      });

      // Rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.vy += 0.14;
        ctx.save();
        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= -1) {
          explode(r.x, r.y, 58);
          rockets.splice(i, 1);
        }
      }

      // Dual-ring firework trails & starlight
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.075;
        p.vx *= 0.986;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size * 0.95;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.fillStyle = p.isStar ? '#FFFFFF' : p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.isStar ? p.size * 1.45 : p.size * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      clearTimeout(bigTimer);
      clearTimeout(endTimer);
      window.removeEventListener('resize', resize);
    };
  }, [burstKey]);

  return (
    <>
      {active && <canvas ref={canvasRef} className="ny2027-canvas" aria-hidden="true" />}

      {showBig2027 && (
        <div className="ny2027-hero-overlay" aria-hidden="true">
          <div className="ny2027-big-num">2027</div>
          <div className="ny2027-big-sub">HAPPY NEW YEAR · NAATILEVIDE</div>
        </div>
      )}

      {showBanner && (
        <div className="ny2027-pill" role="status" aria-live="polite">
          <span className="ny2027-emblem" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="#151515" />
            </svg>
          </span>
          <div className="ny2027-copy">
            <strong>HAPPY NEW YEAR 2027</strong>
            <span>{countdown}</span>
          </div>
          <button
            type="button"
            className="ny2027-cta"
            onClick={() => setBurstKey((k) => k + 1)}
          >
            Fireworks ✦
          </button>
          <button
            type="button"
            className="ny2027-close"
            aria-label="Dismiss New Year banner"
            onClick={() => setShowBanner(false)}
          >
            ×
          </button>
        </div>
      )}
    </>
  );
}
