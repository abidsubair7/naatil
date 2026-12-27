import { useEffect, useMemo, useState } from 'react';
import { places } from '../data/places';
import AvatarBadge, { AVATARS } from './AvatarGraphic';

const SLIDE_DURATION_MS = 4500;

function readDailyStats() {
  try {
    const raw = JSON.parse(localStorage.getItem('naatilevide-daily-game') || 'null');
    if (raw && typeof raw === 'object') {
      return {
        streak: raw.streak || 0,
        points: raw.points || 0,
        unlockedCount: Array.isArray(raw.unlockedIds) ? raw.unlockedIds.length : 0,
      };
    }
  } catch {
    // ignore
  }
  return { streak: 0, points: 0, unlockedCount: 0 };
}

function getPersona(category) {
  const map = {
    'Hill Station': 'Mist Chaser',
    Waterfall: 'Waterfall Hunter',
    Beach: 'Coast Seeker',
    Nature: 'Backwater Drifter',
    Heritage: 'Heritage Keeper',
    Historical: 'Story Seeker',
    Museum: 'Culture Buff',
  };
  return map[category] || 'Kerala Explorer';
}

function loadImg(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function drawWrappedPNG(stats) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');

  // Rich forest-green to warm cream split editorial background
  ctx.fillStyle = '#124B3F';
  ctx.fillRect(0, 0, 1080, 1920);

  // Playful pop-art halftone/geometric accents
  ctx.fillStyle = 'rgba(255, 199, 0, 0.14)';
  ctx.beginPath();
  ctx.arc(960, 180, 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(249, 168, 212, 0.14)';
  ctx.beginPath();
  ctx.arc(100, 1780, 280, 0, Math.PI * 2);
  ctx.fill();

  // Top Pill Tag
  ctx.fillStyle = '#FFC700';
  ctx.beginPath();
  ctx.roundRect(72, 74, 340, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#15171A';
  ctx.font = '900 24px Arial, sans-serif';
  ctx.fillText('KERALA WRAPPED', 112, 110);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '800 26px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('naatilevide.in', 1008, 110);
  ctx.textAlign = 'left';

  // Main Cream Editorial Poster Card with hard offset shadow
  ctx.fillStyle = '#092B24';
  ctx.beginPath();
  ctx.roundRect(86, 176, 936, 1520, 52);
  ctx.fill();

  ctx.fillStyle = '#F7F5EF';
  ctx.beginPath();
  ctx.roundRect(72, 160, 936, 1520, 52);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#15171A';
  ctx.stroke();

  // Illustrated Kerala Hero Window inside Poster
  const heroSrc = '/illustrations/hero-kerala.jpg';
  const avatarSrc = (AVATARS.find((a) => a.id === stats.avatarId) || AVATARS[0]).src;
  const [heroImg, avatarImg] = await Promise.all([loadImg(heroSrc), loadImg(avatarSrc)]);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(108, 196, 864, 520, 38);
  ctx.clip();
  if (heroImg) {
    ctx.drawImage(heroImg, 108, 196, 864, 520);
  } else {
    ctx.fillStyle = '#CFE0AA';
    ctx.fillRect(108, 196, 864, 520);
  }
  const scrim = ctx.createLinearGradient(0, 420, 0, 716);
  scrim.addColorStop(0, 'rgba(18,75,63,0)');
  scrim.addColorStop(1, 'rgba(18,75,63,0.72)');
  ctx.fillStyle = scrim;
  ctx.fillRect(108, 196, 864, 520);
  ctx.restore();

  ctx.lineWidth = 5;
  ctx.strokeStyle = '#15171A';
  ctx.beginPath();
  ctx.roundRect(108, 196, 864, 520, 38);
  ctx.stroke();

  // Overlapping Avatar Circle on Left Edge of Illustration
  const cx = 216;
  const cy = 716;
  const r = 88;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  if (avatarImg) {
    ctx.drawImage(avatarImg, cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.fillStyle = '#124B3F';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
  ctx.restore();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#F7F5EF';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#15171A';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // User Name & Persona
  ctx.fillStyle = '#15171A';
  ctx.font = '900 72px Arial, sans-serif';
  ctx.fillText(stats.name, 332, 795);

  ctx.fillStyle = '#F0784B';
  ctx.font = '800 32px Arial, sans-serif';
  ctx.fillText(`${stats.persona.toUpperCase()} · ${stats.homeDistrict.toUpperCase()}`, 334, 848);

  // 2x2 Bento Stat Cards with Pop-Art Shadows
  const bento = [
    { label: 'EXPLORED', value: `${stats.exploredCount} spots`, bg: '#F9A8D4', x: 112, y: 910 },
    { label: 'SAVED', value: `${stats.savedCount} places`, bg: '#C5D89D', x: 556, y: 910 },
    { label: 'TOP DISTRICT', value: stats.topDistrict, bg: '#7DD3FC', x: 112, y: 1180 },
    { label: 'DAILY GAME', value: `${stats.points} pts · ${stats.streak}d`, bg: '#FFC700', x: 556, y: 1180 },
  ];

  bento.forEach((b) => {
    // Hard shadow
    ctx.fillStyle = '#15171A';
    ctx.beginPath();
    ctx.roundRect(b.x + 8, b.y + 8, 412, 232, 34);
    ctx.fill();

    // Card fill
    ctx.fillStyle = b.bg;
    ctx.beginPath();
    ctx.roundRect(b.x, b.y, 412, 232, 34);
    ctx.fill();
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#15171A';
    ctx.stroke();

    ctx.fillStyle = '#15171A';
    ctx.font = '800 24px Arial, sans-serif';
    ctx.fillText(b.label, b.x + 32, b.y + 68);

    ctx.font = '900 44px Arial, sans-serif';
    ctx.fillText(b.value, b.x + 32, b.y + 152);
  });

  // Bottom Stamp Strip inside Poster
  ctx.fillStyle = '#124B3F';
  ctx.beginPath();
  ctx.roundRect(112, 1468, 856, 152, 30);
  ctx.fill();

  ctx.fillStyle = '#FFC700';
  ctx.font = '800 24px Arial, sans-serif';
  ctx.fillText('TOP DESTINATION', 152, 1524);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 46px Arial, sans-serif';
  ctx.fillText(stats.topPlace, 152, 1584);

  // Outer Footer Callout
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 32px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Discover Kerala & build yours at naatilevide.in', 540, 1796);
  ctx.textAlign = 'left';

  return canvas;
}

export default function WrappedModal({ open, userProfile, savedIds, recentIds, onClose, onShowToast }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const stats = useMemo(() => {
    const name = userProfile?.name && userProfile.name !== 'Traveller' ? userProfile.name : 'Traveller';
    const interacted = [...new Set([...savedIds, ...recentIds])]
      .map((id) => places.find((p) => p.id === id))
      .filter(Boolean);

    const catCounts = {};
    const distCounts = {};
    interacted.forEach((p) => {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
      distCounts[p.district] = (distCounts[p.district] || 0) + 1;
    });

    const topCategory = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Nature';
    const topDistrict =
      Object.entries(distCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ||
      (userProfile?.homeDistrict && userProfile.homeDistrict !== 'All' ? userProfile.homeDistrict : 'Idukki');

    const daily = readDailyStats();

    return {
      name,
      avatarId: userProfile?.avatarId || 'avatar-1',
      homeDistrict:
        userProfile?.homeDistrict && userProfile.homeDistrict !== 'All'
          ? userProfile.homeDistrict
          : topDistrict,
      exploredCount: recentIds.length,
      savedCount: savedIds.length,
      topCategory,
      topDistrict,
      topPlace: interacted[0]?.name || 'Kanthalloor',
      persona: getPersona(topCategory),
      streak: daily.streak,
      points: daily.points,
      unlockedCount: daily.unlockedCount,
    };
  }, [userProfile, savedIds, recentIds, open]);

  useEffect(() => {
    if (!open) {
      setSlideIdx(0);
      setPaused(false);
      return;
    }
    if (paused) return;
    const t = setInterval(() => {
      setSlideIdx((i) => (i + 1) % 5);
    }, SLIDE_DURATION_MS);
    return () => clearInterval(t);
  }, [open, paused]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') setSlideIdx((i) => (i + 1) % 5);
      if (e.key === 'ArrowLeft') setSlideIdx((i) => (i + 4) % 5);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const slides = [
    {
      isProfileIntro: true,
      bg: '#124B3F',
      label: `${stats.name}'s Wrapped`,
      stat: `${stats.homeDistrict} · ${stats.topPlace}`,
      sub: 'Tap right or wait to watch your Kerala story',
    },
    {
      bg: '#F9A8D4',
      label: 'Explores Kerala',
      stat: `${stats.exploredCount} places viewed · ${stats.savedCount} saved`,
      sub: `Latest stop: ${stats.topPlace}`,
      img: '/illustrations/wrapped-1.jpg',
    },
    {
      bg: '#C5D89D',
      label: stats.persona,
      stat: `Top vibe: ${stats.topCategory}`,
      sub: `Favourite district: ${stats.topDistrict}`,
      img: '/illustrations/wrapped-2.jpg',
    },
    {
      bg: '#FFC700',
      label: 'Plays Daily',
      stat: `${stats.points} Explorer pts · ${stats.streak}d streak`,
      sub: `${stats.unlockedCount} / ${places.length} Passport unlocked`,
      img: '/illustrations/wrapped-3.jpg',
    },
    {
      bg: '#7DD3FC',
      label: 'Kerala Wrapped',
      stat: `${stats.name}'s Travel Story`,
      sub: 'Share your Kerala journey with friends',
      img: '/illustrations/wrapped-4.jpg',
    },
  ];

  const activeSlide = slides[slideIdx];

  const handleDownload = async () => {
    const canvas = await drawWrappedPNG(stats);
    const link = document.createElement('a');
    link.download = `naatilevide-wrapped-${stats.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    onShowToast('Wrapped card downloaded!');
  };

  const handleShare = async () => {
    const canvas = await drawWrappedPNG(stats);
    canvas.toBlob(async (blob) => {
      const shareText = `${stats.name}'s Naatilevide? Wrapped:\nPersona: ${stats.persona}\nExplored: ${stats.exploredCount} places · Saved: ${stats.savedCount}\nGame: ${stats.points} pts (${stats.streak}-day streak)\nhttps://www.naatilevide.in/`;
      const file = new File([blob], 'naatilevide-wrapped.png', { type: 'image/png' });
      try {
        if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
          await navigator.share({ title: `${stats.name}'s Kerala Wrapped`, text: shareText, files: [file] });
        } else if (navigator.share) {
          await navigator.share({ title: `${stats.name}'s Kerala Wrapped`, text: shareText });
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareText);
          onShowToast('Wrapped summary copied!');
        }
      } catch {
        // ignore cancel
      }
    }, 'image/png');
  };

  return (
    <div
      className="app-modal-backdrop open"
      id="wrappedModal"
      role="dialog"
      aria-modal="true"
      aria-label="Your Naatilevide Wrapped"
      onClick={(e) => {
        if (e.target.id === 'wrappedModal') onClose();
      }}
    >
      <div
        className={`wrapped-story-shell${activeSlide.isProfileIntro ? ' is-intro' : ''}`}
        style={{ background: activeSlide.bg }}
      >
        {/* Full-screen Background Illustration (Slides 2-5) */}
        {!activeSlide.isProfileIntro && (
          <>
            <img
              key={`img-${slideIdx}`}
              src={activeSlide.img}
              alt={activeSlide.label}
              className="wrapped-full-bg"
            />
            <div
              className="wrapped-full-scrim"
              style={{
                background: `linear-gradient(180deg, ${activeSlide.bg}dd 0%, transparent 26%, transparent 56%, ${activeSlide.bg}f2 100%)`,
              }}
            />
          </>
        )}

        {/* Video-style Progress Bars */}
        <div
          className="wrapped-progress-row"
          style={{ position: 'relative', zIndex: 2, gridTemplateColumns: `repeat(${slides.length}, 1fr)` }}
        >
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className="wrapped-progress-track"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setSlideIdx(i)}
            >
              <span
                key={`${i}-${slideIdx}-${paused}`}
                className={`wrapped-progress-fill${i < slideIdx ? ' done' : ''}${i === slideIdx && !paused ? ' active' : ''}`}
              />
            </button>
          ))}
        </div>

        {/* Top Header */}
        <div className="wrapped-top-row" style={{ position: 'relative', zIndex: 2 }}>
          <h2 className="wrapped-user-name">{stats.name}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className="wrapped-icon-btn"
              aria-label={paused ? 'Play' : 'Pause'}
              onClick={() => setPaused((p) => !p)}
            >
              {paused ? '▶' : '❚❚'}
            </button>
            <button type="button" className="wrapped-icon-btn" aria-label="Close Wrapped" onClick={onClose}>
              ×
            </button>
          </div>
        </div>

        {/* Tap Left/Right Stage */}
        <div
          key={slideIdx}
          className="wrapped-stage"
          style={{ position: 'relative', zIndex: 2 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const isLeft = e.clientX - rect.left < rect.width / 2;
            setSlideIdx((i) => (isLeft ? (i + slides.length - 1) % slides.length : (i + 1) % slides.length));
          }}
        >
          {activeSlide.isProfileIntro && (
            <div className="wrapped-intro-hero">
              <div className="wrapped-intro-ring">
                <AvatarBadge avatarId={stats.avatarId} name={stats.name} size={112} />
              </div>
              <div className="wrapped-intro-name">{stats.name}</div>
              <div className="wrapped-intro-place">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
                  <circle cx="12" cy="10" r="2.2" />
                </svg>
                <span>{stats.homeDistrict} · {stats.topPlace}</span>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Caption & Actions */}
        <div key={`cap-${slideIdx}`} className="wrapped-bottom-copy" style={{ position: 'relative', zIndex: 2 }}>
          <div className="wrapped-label">{activeSlide.label}</div>
          <div className="wrapped-stat">{activeSlide.stat}</div>
          <div className="wrapped-sub">{activeSlide.sub}</div>

          <div className="wrapped-dots">
            {slides.map((_, i) => (
              <span key={i} className={`wrapped-dot${i === slideIdx ? ' active' : ''}`} />
            ))}
          </div>

          <div className="wrapped-actions">
            <button type="button" className="wrapped-btn-dark" onClick={handleShare}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="18" cy="5" r="3" />
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="19" r="3" />
                <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
              </svg>
              <span>Share Wrapped</span>
            </button>
            <button type="button" className="wrapped-btn-light" onClick={handleDownload}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />
              </svg>
              <span>Save Card</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
