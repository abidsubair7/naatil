import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AvatarBadge from './AvatarGraphic';
import { renderTravelerCardCanvas } from '../utils/wrappedPoster';

function getExplorerRank(xp) {
  const level = Math.floor((Number(xp) || 0) / 100) + 1;
  const titles = ['Wanderer', 'Trailblazer', 'Pathfinder', 'Coast Seeker', 'Kerala Legend'];
  const title = titles[Math.min(level - 1, titles.length - 1)];
  const progress = (Number(xp) || 0) % 100;
  return { level, title, progress };
}

export default function TravelerCard3D({
  name = 'Traveller',
  avatarId = 'avatar-1',
  homeDistrict = 'Kerala',
  personalityName = 'Kerala Explorer',
  totalXP = 0,
  savedCount = 0,
  verifiedCount = 0,
  districtsCount = 0,
  badgesCount = 0,
  year = 2026,
  onPrimaryAction,
  primaryLabel = `View ${year} Wrapped`,
}) {
  const sceneRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, moved: false });
  const navigate = useNavigate();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 28 });
  const [flipped, setFlipped] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  const rank = getExplorerRank(totalXP);

  const updateTiltFromPoint = (clientX, clientY, maxRy = 20, maxRx = 14) => {
    const el = sceneRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setTilt({
      rx: Number(((0.5 - py) * maxRx * 2).toFixed(2)),
      ry: Number(((px - 0.5) * maxRy * 2).toFixed(2)),
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  const handlePointerDown = (e) => {
    if (e.target.closest('button')) return;
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      if (Math.hypot(dx, dy) > 6) dragRef.current.moved = true;
      const ry = Math.max(-42, Math.min(42, dx * 0.36));
      const rx = Math.max(-22, Math.min(22, -dy * 0.24));
      setTilt({
        rx: Number(rx.toFixed(2)),
        ry: Number(ry.toFixed(2)),
        gx: Math.max(10, Math.min(90, 50 + Math.round(dx * 0.25))),
        gy: Math.max(10, Math.min(90, 35 + Math.round(dy * 0.25))),
      });
      return;
    }
    if (e.pointerType === 'mouse') {
      updateTiltFromPoint(e.clientX, e.clientY, 16, 11);
    }
  };

  const handlePointerUp = (e) => {
    if (!dragRef.current.active) return;
    const wasTap = !dragRef.current.moved;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 28 });
    if (wasTap && !e.target.closest('button')) {
      setFlipped((f) => !f);
    }
  };

  const resetTilt = () => {
    if (!dragRef.current.active) {
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 28 });
    }
  };

  const handlePrimaryClick = (e) => {
    e.stopPropagation();
    if (onPrimaryAction) onPrimaryAction();
    else navigate(`/wrapped/${year}/`);
  };

  const handleShareCard = async (e) => {
    e.stopPropagation();
    setShareStatus('Preparing card…');
    try {
      const cardData = {
        name,
        avatarId,
        homeDistrict,
        personalityName,
        totalXP,
        savedCount,
        verifiedCount,
        districtsCount,
        badgesCount,
        year,
      };
      const canvas = await renderTravelerCardCanvas(cardData);
      const slug = (name || 'traveller').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'traveller';
      const shareUrl = `${window.location.origin}/wrapped/${year}/${slug}/`;
      const shareText = `${name}'s Naatilevide? Kerala Explorer Card (${personalityName} · ${totalXP} XP)\n${shareUrl}`;

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      const file = blob ? new File([blob], `naatilevide-card-${slug}.png`, { type: 'image/png' }) : null;

      if (navigator.share && file && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: `${name}'s Kerala Explorer Card`, text: shareText, files: [file] });
        setShareStatus('Shared!');
      } else if (navigator.share) {
        await navigator.share({ title: `${name}'s Kerala Explorer Card`, text: shareText, url: shareUrl });
        setShareStatus('Shared!');
      } else {
        const link = document.createElement('a');
        link.download = `naatilevide-card-${slug}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareUrl);
          setShareStatus('Card PNG saved & link copied!');
        } else {
          setShareStatus('Card PNG downloaded!');
        }
      }
    } catch {
      setShareStatus('');
    }
    setTimeout(() => setShareStatus(''), 2600);
  };

  return (
    <div className="tcard-scene" ref={sceneRef}>
      <div
        className={`tcard-3d-rotator${flipped ? ' is-flipped' : ''}`}
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (flipped ? 180 : 0)}deg)`,
          '--gx': `${tilt.gx}%`,
          '--gy': `${tilt.gy}%`,
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={resetTilt}
        onPointerLeave={resetTilt}
        role="button"
        tabIndex={0}
        aria-label={`${name}'s Kerala Explorer Pass. Drag to tilt or tap to flip.`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        {/* FRONT FACE */}
        <div className="tcard-glass-card tcard-face-front">
          <div className="tcard-glass-inner">
            <div className="tcard-art-layer" aria-hidden="true">
              <svg className="tcard-scene-svg" viewBox="0 0 320 240" fill="none" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="tcSky" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0F5A4A" />
                    <stop offset="52%" stopColor="#1E3A5F" />
                    <stop offset="100%" stopColor="#FF7548" />
                  </linearGradient>
                  <radialGradient id="tcSun" cx="72%" cy="32%" r="42%">
                    <stop offset="0%" stopColor="#FFE066" stopOpacity="0.95" />
                    <stop offset="45%" stopColor="#FF7548" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#FF7548" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="tcHill1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2A9D8F" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#0E2A2F" stopOpacity="0.95" />
                  </linearGradient>
                  <linearGradient id="tcHill2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1D6952" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#091316" stopOpacity="1" />
                  </linearGradient>
                </defs>

                <rect width="320" height="240" fill="url(#tcSky)" />
                <rect width="320" height="240" fill="url(#tcSun)" />

                <circle cx="48" cy="36" r="1.5" fill="#FFF" opacity="0.7" />
                <circle cx="118" cy="24" r="1.2" fill="#FFE066" opacity="0.8" />
                <circle cx="192" cy="42" r="1.8" fill="#FFF" opacity="0.6" />
                <circle cx="272" cy="28" r="1.3" fill="#FFF" opacity="0.75" />

                <path d="M-10 135C50 92 115 118 175 102C235 86 280 112 330 96V240H-10Z" fill="url(#tcHill1)" />
                <path d="M-10 162C65 130 140 168 215 144C268 127 302 142 330 132V240H-10Z" fill="url(#tcHill2)" />

                <circle cx="232" cy="76" r="24" fill="#FFC400" opacity="0.92" />

                <g opacity="0.88">
                  <path d="M286 154C282 122 274 96 266 78" stroke="#081C18" strokeWidth="5" strokeLinecap="round" />
                  <path d="M266 78C246 72 232 80 224 90C238 86 252 84 266 84Z" fill="#081C18" />
                  <path d="M266 78C252 60 236 58 224 64C239 66 252 71 264 78Z" fill="#081C18" />
                  <path d="M266 78C280 62 298 64 310 74C295 73 280 75 268 80Z" fill="#081C18" />
                  <path d="M266 78C286 78 302 90 310 104C294 94 280 86 266 83Z" fill="#081C18" />
                </g>

                <g className="tcard-boat-float">
                  <path d="M168 148H224L216 158H176L168 148Z" fill="#F0784B" />
                  <path d="M178 148C182 135 210 135 214 148Z" fill="#FFC400" />
                  <rect x="190" y="141" width="12" height="5" rx="2" fill="#124B3F" />
                </g>
              </svg>
            </div>

            <div className="tcard-bg-scrim" aria-hidden="true" />
            <div className="tcard-sheen" aria-hidden="true" />

            <div className="tcard-top-row">
              <span className="tcard-rank-pill">
                LV.{rank.level} · {rank.title.toUpperCase()}
              </span>
              <button
                type="button"
                className="tcard-top-badge tcard-flip-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(true);
                }}
              >
                <span className="tcard-live-dot" />
                <span>FLIP ↻</span>
              </button>
            </div>

            <div className="tcard-content">
              <div className="tcard-avatar-circle">
                <AvatarBadge avatarId={avatarId} name={name} size={74} />
              </div>

              <h3 className="tcard-user-name">{name || 'Traveller'}</h3>
              <p className="tcard-user-sub">
                {homeDistrict === 'All' ? 'Kerala Explorer' : `${homeDistrict}, Kerala`}
              </p>

              <div className="tcard-badge-row">
                <span className="tcard-role-pill">
                  <span className="tcard-role-dot" aria-hidden="true">✦</span>
                  <span>{personalityName}</span>
                </span>
                <span className="tcard-plus-pill">+{badgesCount || districtsCount}</span>
              </div>

              <div className="tcard-xp-track-wrap">
                <div className="tcard-xp-track">
                  <div className="tcard-xp-fill" style={{ width: `${Math.max(12, rank.progress)}%` }} />
                </div>
                <span className="tcard-xp-next">{100 - rank.progress} XP to Lv.{rank.level + 1}</span>
              </div>

              <div className="tcard-stats-row">
                <div className="tcard-stat-col">
                  <strong>★ {verifiedCount}</strong>
                  <span>visited</span>
                </div>
                <div className="tcard-stat-col tcard-stat-mid">
                  <strong>{savedCount}</strong>
                  <span>saved</span>
                </div>
                <div className="tcard-stat-col">
                  <strong>{totalXP} XP</strong>
                  <span>score</span>
                </div>
              </div>

              <div className="tcard-actions-row">
                <button
                  type="button"
                  className="tcard-icon-action"
                  aria-label="Share Explorer Card"
                  title="Share Explorer Card"
                  onClick={handleShareCard}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="tcard-primary-cta"
                  onClick={handlePrimaryClick}
                >
                  {shareStatus || primaryLabel}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* BACK FACE */}
        <div className="tcard-glass-card tcard-face-back">
          <div className="tcard-glass-inner tcard-back-inner">
            <div className="tcard-sheen" aria-hidden="true" />
            <div className="tcard-back-topbar">
              <span className="tcard-rank-pill">PASS {year}</span>
              <button
                type="button"
                className="tcard-top-badge tcard-flip-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(false);
                }}
              >
                <span>FRONT ↻</span>
              </button>
            </div>

            <div className="tcard-back-body">
              <div className="tcard-back-title">{name || 'Traveller'}</div>
              <div className="tcard-back-sub">
                {personalityName} · {homeDistrict === 'All' ? 'Kerala' : homeDistrict}
              </div>

              <div className="tcard-back-grid">
                <div className="tcard-back-cell">
                  <strong>{verifiedCount}</strong>
                  <span>Verified Visits</span>
                </div>
                <div className="tcard-back-cell">
                  <strong>{savedCount}</strong>
                  <span>Saved Places</span>
                </div>
                <div className="tcard-back-cell">
                  <strong>{districtsCount}/14</strong>
                  <span>Districts</span>
                </div>
                <div className="tcard-back-cell">
                  <strong>{badgesCount}</strong>
                  <span>Badges Earned</span>
                </div>
              </div>

              <div className="tcard-back-footer">
                <span>Drag card to tilt · Tap to flip</span>
                <span>naatilevide.in</span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, position: 'relative', zIndex: 3 }}>
              <button
                type="button"
                className="tcard-primary-cta"
                style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', border: '1px solid rgba(255,255,255,0.24)' }}
                onClick={handleShareCard}
              >
                Share Card
              </button>
              <button
                type="button"
                className="tcard-primary-cta"
                onClick={handlePrimaryClick}
              >
                {primaryLabel}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
