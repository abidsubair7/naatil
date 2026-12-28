import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AvatarBadge from '../components/AvatarGraphic';
import {
  WRAPPED_YEAR,
  computeWrappedData,
  saveYearlySnapshot,
} from '../utils/wrappedEngine';
import {
  POSTER_FORMATS,
  downloadWrappedPoster,
  renderWrappedPosterCanvas,
} from '../utils/wrappedPoster';
import '../styles/wrapped.css';

function AnimatedCounter({ value, suffix = '' }) {
  const target = Number(value) || 0;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 680;
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <>
      {display.toLocaleString()}
      {suffix}
    </>
  );
}

const SLIDE_THEMES = [
  { bg: '#124F40', dark: true, tag: 'SLIDE 01 · YOUR KERALA STORY' },
  { bg: '#C6DDA5', dark: false, tag: 'SLIDE 02 · PLACES YOU EXPLORED' },
  { bg: '#151515', dark: true, tag: 'SLIDE 03 · YOUR FAVOURITE DESTINATION' },
  { bg: '#FFC400', dark: false, tag: 'SLIDE 04 · YOUR TRAVEL PERSONALITY' },
  { bg: '#7DD3F7', dark: false, tag: 'SLIDE 05 · YOUR JOURNEY' },
  { bg: '#F5A5D0', dark: false, tag: 'SLIDE 06 · YOUR TRAVEL HIGHLIGHTS' },
  { bg: '#124F40', dark: true, tag: 'SLIDE 07 · SHARE YOUR WRAPPED' },
];

export default function Wrapped2026Page() {
  const { username } = useParams();
  const [mode, setMode] = useState('landing'); // 'landing' | 'story'
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [posterFormat, setPosterFormat] = useState('story');
  const [posterMime, setPosterMime] = useState('image/png');
  const [publicSnapshot, setPublicSnapshot] = useState(null);
  const [publicError, setPublicError] = useState('');
  const [toast, setToast] = useState('');
  const touchStartX = useRef(null);

  const localWrapped = useMemo(() => computeWrappedData(WRAPPED_YEAR), []);

  // Load shared public profile if /wrapped/2026/:username is visited
  useEffect(() => {
    document.title = `Naatilevide Kerala Wrapped ${WRAPPED_YEAR}`;
    if (!username) return;
    if (username.toLowerCase() === localWrapped.usernameSlug) {
      setMode('story');
      return;
    }
    let cancelled = false;
    fetch(`/api/wrapped?year=${WRAPPED_YEAR}&action=public&username=${encodeURIComponent(username)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Unable to load Wrapped profile');
        if (!cancelled && json.snapshot) {
          setPublicSnapshot(json.snapshot);
          setMode('story');
        } else if (!cancelled) {
          setPublicError('This Wrapped profile is unavailable or private.');
        }
      })
      .catch((err) => {
        if (!cancelled) setPublicError(err.message || 'This Wrapped profile is private.');
      });
    return () => {
      cancelled = true;
    };
  }, [username, localWrapped.usernameSlug]);

  const wrapped = useMemo(() => {
    if (!publicSnapshot) return localWrapped;
    return {
      ...localWrapped,
      name: publicSnapshot.name,
      usernameSlug: publicSnapshot.usernameSlug,
      avatarId: publicSnapshot.avatarId,
      isPublic: publicSnapshot.isPublic,
      hasActivity: true,
      stats: {
        ...localWrapped.stats,
        ...publicSnapshot.stats,
      },
      personality: publicSnapshot.personality || localWrapped.personality,
    };
  }, [publicSnapshot, localWrapped]);

  const showNotice = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleReveal = async () => {
    if (!wrapped.hasActivity) {
      setMode('story');
      return;
    }
    saveYearlySnapshot(localWrapped);
    setMode('story');
    setSlideIdx(0);
    // Sync snapshot to Vercel API if configured (non-blocking)
    try {
      await fetch(`/api/wrapped?year=${WRAPPED_YEAR}&action=generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerId: localWrapped.playerId,
          name: localWrapped.name,
          usernameSlug: localWrapped.usernameSlug,
          avatarId: localWrapped.avatarId,
          isPublic: localWrapped.isPublic,
          stats: {
            totalVerifiedExplored: localWrapped.stats.totalVerifiedExplored,
            totalViewed: localWrapped.stats.totalViewed,
            totalSaved: localWrapped.stats.totalSaved,
            districtsExploredCount: localWrapped.stats.districtsExploredCount,
            topDistrict: localWrapped.stats.topDistrict,
            topDestination: localWrapped.stats.topDestination
              ? {
                  name: localWrapped.stats.topDestination.name,
                  district: localWrapped.stats.topDestination.district,
                  category: localWrapped.stats.topDestination.category,
                  image: localWrapped.stats.topDestination.image,
                }
              : null,
            totalXP: localWrapped.stats.totalXP,
            favouriteCategory: localWrapped.stats.favouriteCategory,
            activeMonth: localWrapped.stats.activeMonth,
          },
          personality: {
            key: localWrapped.personality.key,
            name: localWrapped.personality.name,
            description: localWrapped.personality.description,
            reason: localWrapped.personality.reason,
          },
          achievementsEarned: localWrapped.achievements.filter((a) => a.earned).map((a) => a.id),
        }),
      });
    } catch {
      // local snapshot already saved
    }
  };

  // Auto-advance timer in story mode
  useEffect(() => {
    if (mode !== 'story' || !wrapped.hasActivity || paused) return;
    if (slideIdx === 6) return; // pause on final share slide
    const t = setTimeout(() => setSlideIdx((i) => Math.min(6, i + 1)), 6000);
    return () => clearTimeout(t);
  }, [mode, slideIdx, paused, wrapped.hasActivity]);

  // Keyboard navigation
  useEffect(() => {
    if (mode !== 'story') return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') setSlideIdx((i) => Math.min(6, i + 1));
      if (e.key === 'ArrowLeft') setSlideIdx((i) => Math.max(0, i - 1));
      if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
      if (e.key === 'Escape') setMode('landing');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode]);

  const shareUrl = `${window.location.origin}/wrapped/${WRAPPED_YEAR}/${wrapped.usernameSlug}/`;

  const handleDownloadPoster = async () => {
    await downloadWrappedPoster(wrapped, posterFormat, posterMime);
    showNotice('Poster downloaded!');
  };

  const handleShareWrapped = async () => {
    const canvas = await renderWrappedPosterCanvas(wrapped, posterFormat);
    const shareText = `${wrapped.name}'s Naatilevide Kerala Wrapped ${WRAPPED_YEAR}\nPersonality: ${wrapped.personality.name}\nExplored: ${wrapped.stats.totalVerifiedExplored || wrapped.stats.totalViewed} spots · Saved: ${wrapped.stats.totalSaved}\nScore: ${wrapped.stats.totalXP} XP\n${shareUrl}`;
    canvas.toBlob(async (blob) => {
      try {
        const file = blob ? new File([blob], `naatilevide-wrapped-${WRAPPED_YEAR}.png`, { type: 'image/png' }) : null;
        if (navigator.share && file && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
          await navigator.share({ title: `Kerala Wrapped ${WRAPPED_YEAR}`, text: shareText, files: [file] });
        } else if (navigator.share) {
          await navigator.share({ title: `Kerala Wrapped ${WRAPPED_YEAR}`, text: shareText, url: shareUrl });
        } else if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(shareText);
          showNotice('Wrapped share link copied!');
        }
      } catch {
        // user cancelled share sheet
      }
    }, 'image/png');
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      showNotice('Public Wrapped link copied!');
    } catch {
      showNotice(shareUrl);
    }
  };

  // Private or error state for shared link
  if (publicError) {
    return (
      <div className="wrapped-page">
        <div className="w-blob w-blob-1" />
        <div className="w-blob w-blob-2" />
        <div className="w-landing-shell" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <div className="w-story-card" style={{ maxWidth: 480 }}>
            <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-serif)' }}>Wrapped Unavailable</h1>
            <p style={{ margin: '0 0 18px', color: '#4b5563' }}>{publicError}</p>
            <Link to="/wrapped/2026/" className="w-btn-primary">
              View My 2026 Wrapped
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty state when user has zero travel activity
  if (mode === 'story' && !wrapped.hasActivity) {
    return (
      <div className="wrapped-page">
        <div className="w-blob w-blob-1" />
        <div className="w-blob w-blob-2" />
        <div className="w-landing-shell" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
          <div className="w-story-card" style={{ maxWidth: 520, padding: 32 }}>
            <span className="w-year-badge">KERALA WRAPPED 2026</span>
            <h1 className="w-story-heading" style={{ fontSize: 34 }}>
              YOUR KERALA STORY IS WAITING.
            </h1>
            <p style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>Every journey begins somewhere.</p>
            <p style={{ fontSize: 14, color: '#4b5563', margin: '0 0 22px', lineHeight: 1.6 }}>
              Start exploring Kerala and create your own Wrapped.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/" className="w-btn-primary">
                DISCOVER PLACES
              </Link>
              <button type="button" className="w-nav-btn" onClick={() => setMode('landing')}>
                Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Story Player (7 Slides)
  if (mode === 'story') {
    const theme = SLIDE_THEMES[slideIdx];
    const topDest = wrapped.stats.topDestination;
    const earnedBadges = wrapped.achievements.filter((a) => a.earned);

    return (
      <div
        className={`w-story-viewport${theme.dark ? ' is-dark' : ''}`}
        style={{ background: theme.bg, color: theme.dark ? '#FFFFFF' : '#151515' }}
        onTouchStart={(e) => {
          touchStartX.current = e.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current == null) return;
          const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          if (dx < -45) setSlideIdx((i) => Math.min(6, i + 1));
          if (dx > 45) setSlideIdx((i) => Math.max(0, i - 1));
          touchStartX.current = null;
        }}
      >
        {/* Ambient Apple Replay / Spotify Aurora */}
        <div className="w-story-aurora" aria-hidden="true" />

        {/* Cinematic background for Slide 03 */}
        {slideIdx === 2 && topDest?.image && (
          <img src={topDest.image} alt={topDest.name} className="w-cinematic-bg" />
        )}

        {/* Confetti on Slide 07 */}
        {slideIdx === 6 && (
          <div className="w-confetti-layer" aria-hidden="true">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="w-confetti-dot"
                style={{
                  left: `${(i * 5.7) % 98}%`,
                  background: ['#FFC400', '#FF7548', '#F5A5D0', '#7DD3F7', '#C6DDA5'][i % 5],
                  animationDelay: `${(i % 6) * 0.45}s`,
                }}
              />
            ))}
          </div>
        )}

        <div className="w-story-header">
          <div className="w-progress-grid">
            {SLIDE_THEMES.map((_, i) => (
              <button
                key={i}
                type="button"
                className="w-progress-btn"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => setSlideIdx(i)}
              >
                <span
                  key={`${i}-${slideIdx}-${paused}`}
                  className={`w-progress-fill${i < slideIdx ? ' done' : ''}${i === slideIdx && !paused ? ' active' : ''}`}
                />
              </button>
            ))}
          </div>
          <div className="w-story-controls">
            <span className="w-slide-tag">{theme.tag}</span>
            <div className="w-ctrl-btns">
              <button
                type="button"
                className="w-icon-circle"
                aria-label={paused ? 'Resume' : 'Pause'}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? '▶' : '❚❚'}
              </button>
              <button
                type="button"
                className="w-icon-circle"
                aria-label="Exit story"
                onClick={() => setMode('landing')}
              >
                ×
              </button>
            </div>
          </div>
        </div>

        <div key={slideIdx} className="w-story-body">
          {slideIdx === 0 && (
            <div style={{ textAlign: 'center' }}>
              <div className="w-watermark-2026">2026</div>
              <span className="w-year-badge">2026 REPLAY · NAATILEVIDE</span>
              <h1 className="w-story-heading">2026 WAS YOUR YEAR OF EXPLORATION.</h1>
              <div className="w-replay-glass" style={{ maxWidth: 460, margin: '20px auto 0', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
                  <div style={{ borderRadius: '50%', padding: 4, background: 'linear-gradient(135deg, #FFC400, #FF7548, #F5A5D0)' }}>
                    <AvatarBadge avatarId={wrapped.avatarId} name={wrapped.name} size={94} />
                  </div>
                </div>
                <h2 style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif)', fontSize: 30, color: '#fff' }}>{wrapped.name}</h2>
                <div style={{ fontWeight: 800, color: '#FFC400', marginBottom: 14, fontSize: 14 }}>
                  {wrapped.personality.name} · {wrapped.stats.totalXP} XP
                </div>
                <img
                  src="/illustrations/hero-kerala.jpg"
                  alt="Kerala landscape"
                  style={{ width: '100%', height: 164, objectFit: 'cover', borderRadius: 20, border: '2px solid rgba(255,255,255,0.35)' }}
                />
              </div>
            </div>
          )}

          {slideIdx === 1 && (
            <div>
              <span className="w-year-badge" style={{ background: '#151515', color: '#FFC400' }}>YOUR EXPLORATION</span>
              <h1 className="w-story-heading" style={{ marginBottom: 4 }}>PLACES YOU EXPLORED</h1>
              <div className="w-giant-hero-num">
                <AnimatedCounter value={wrapped.stats.totalVerifiedExplored || wrapped.stats.totalViewed} />
              </div>
              <p style={{ margin: '0 0 16px', fontWeight: 700, fontSize: 15 }}>
                {wrapped.stats.totalVerifiedExplored > 0
                  ? 'Verified Kerala destinations explored in 2026'
                  : 'Kerala destinations discovered so far'}
              </p>
              <div className="w-stat-grid">
                <div className="w-stat-box" style={{ background: '#FFC400' }}>
                  <span className="w-stat-num"><AnimatedCounter value={wrapped.stats.totalVerifiedExplored} /></span>
                  <span className="w-stat-lbl">Verified Visits</span>
                </div>
                <div className="w-stat-box" style={{ background: '#F5A5D0' }}>
                  <span className="w-stat-num"><AnimatedCounter value={wrapped.stats.totalSaved} /></span>
                  <span className="w-stat-lbl">Saved Places</span>
                </div>
                <div className="w-stat-box" style={{ background: '#7DD3F7' }}>
                  <span className="w-stat-num"><AnimatedCounter value={wrapped.stats.districtsExploredCount} /></span>
                  <span className="w-stat-lbl">Districts ({wrapped.stats.totalKeralaDistricts} total)</span>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 2 && (
            <div>
              <span className="w-year-badge" style={{ background: '#FFC400', color: '#151515' }}>#1 TOP DESTINATION</span>
              <h1 className="w-story-heading">YOUR FAVOURITE DESTINATION</h1>
              {topDest ? (
                <div className="w-replay-glass" style={{ overflow: 'hidden', padding: 0 }}>
                  {topDest.image && (
                    <img
                      src={topDest.image}
                      alt={topDest.name}
                      style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }}
                    />
                  )}
                  <div style={{ padding: 22, color: '#fff' }}>
                    <span className="w-year-badge" style={{ marginBottom: 10 }}>
                      {topDest.district} · {topDest.category}
                    </span>
                    <h2 style={{ margin: '0 0 8px', fontFamily: 'var(--font-serif)', fontSize: 34 }}>{topDest.name}</h2>
                    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: 'rgba(255,255,255,0.86)' }}>
                      {topDest.description || 'One of your most revisited Kerala memories.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-story-card">No top destination recorded yet.</div>
              )}
            </div>
          )}

          {slideIdx === 3 && (
            <div>
              <h1 className="w-story-heading">YOUR TRAVEL PERSONALITY</h1>
              <div className="w-story-card" style={{ display: 'grid', gap: 16 }}>
                <img
                  src={wrapped.personality.illustration}
                  alt={wrapped.personality.name}
                  style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 20, border: '2px solid #151515' }}
                />
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <span className="w-year-badge" style={{ background: '#FF7548', color: '#fff', marginBottom: 0 }}>
                      {wrapped.personality.confidence}% MATCH
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 800, color: '#4b5563' }}>Activity-Scored</span>
                  </div>
                  <div className="w-meter-track">
                    <div className="w-meter-fill" style={{ width: `${Math.max(15, wrapped.personality.confidence)}%` }} />
                  </div>
                  <h2 style={{ margin: '12px 0 8px', fontFamily: 'var(--font-serif)', fontSize: 34 }}>
                    {wrapped.personality.name}
                  </h2>
                  <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.6 }}>{wrapped.personality.description}</p>
                  <p style={{ margin: 0, fontSize: 13, color: '#4b5563', fontWeight: 600 }}>{wrapped.personality.reason}</p>
                </div>
              </div>
            </div>
          )}

          {slideIdx === 4 && (
            <div>
              <h1 className="w-story-heading">YOUR JOURNEY</h1>
              <div className="w-stat-grid">
                <div className="w-stat-box" style={{ background: '#FFFFFF' }}>
                  <span className="w-stat-num">
                    {wrapped.stats.totalDistanceKm !== null ? (
                      <AnimatedCounter value={wrapped.stats.totalDistanceKm} suffix=" KM" />
                    ) : (
                      '—'
                    )}
                  </span>
                  <span className="w-stat-lbl">
                    {wrapped.stats.totalDistanceKm !== null ? 'Route Distance' : 'Verify 2+ stops for KM'}
                  </span>
                </div>
                <div className="w-stat-box" style={{ background: '#FFC400' }}>
                  <span className="w-stat-num"><AnimatedCounter value={wrapped.stats.travelDays} /></span>
                  <span className="w-stat-lbl">Active Travel Days</span>
                </div>
                <div className="w-stat-box" style={{ background: '#C6DDA5' }}>
                  <span className="w-stat-num" style={{ fontSize: 28 }}>
                    {wrapped.stats.activeMonth || '2026'}
                  </span>
                  <span className="w-stat-lbl">Most Active Month</span>
                </div>
              </div>
              <div className="w-story-card" style={{ marginTop: 16 }}>
                <strong>Districts Touched:</strong>{' '}
                {wrapped.stats.districtsExploredList.length
                  ? wrapped.stats.districtsExploredList.join(', ')
                  : 'Explore places to map your districts.'}
              </div>
            </div>
          )}

          {slideIdx === 5 && (
            <div>
              <h1 className="w-story-heading">YOUR TRAVEL HIGHLIGHTS</h1>
              <div style={{ display: 'grid', gap: 10 }}>
                <div className="w-highlight-row">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="w-highlight-rank">#1</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280' }}>FAVOURITE CATEGORY</div>
                      <strong style={{ fontSize: 19 }}>{wrapped.stats.favouriteCategory || '—'}</strong>
                    </div>
                  </div>
                </div>
                <div className="w-highlight-row" style={{ animationDelay: '0.08s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="w-highlight-rank">#2</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280' }}>MOST EXPLORED DISTRICT</div>
                      <strong style={{ fontSize: 19 }}>{wrapped.stats.topDistrict || '—'}</strong>
                    </div>
                  </div>
                </div>
                <div className="w-highlight-row" style={{ animationDelay: '0.16s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span className="w-highlight-rank">#3</span>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280' }}>TRAVEL SCORE</div>
                      <strong style={{ fontSize: 19 }}>
                        <AnimatedCounter value={wrapped.stats.totalXP} suffix=" XP" />
                      </strong>
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-story-card" style={{ marginTop: 14 }}>
                <strong>Milestones Unlocked ({earnedBadges.length}/{wrapped.achievements.length})</strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {earnedBadges.length ? (
                    earnedBadges.map((b) => (
                      <span key={b.id} className="w-year-badge" style={{ marginBottom: 0, background: b.badgeColor }}>
                        {b.title}
                      </span>
                    ))
                  ) : (
                    <span style={{ fontSize: 13, color: '#4b5563' }}>Save or verify visits to unlock badges.</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {slideIdx === 6 && (
            <div>
              <h1 className="w-story-heading" style={{ textAlign: 'center', fontSize: 'clamp(24px, 3.8vw, 38px)', marginBottom: 14 }}>
                YOUR YEAR. YOUR KERALA. YOUR STORY.
              </h1>

              {/* Live Editorial Poster Card matching the exact Wrapped Poster Design */}
              <div className="w-poster-preview-wrap">
                <div className="w-poster-top-bar">
                  <span className="w-poster-pill">KERALA WRAPPED {WRAPPED_YEAR}</span>
                  <span className="w-poster-domain">naatilevide.in</span>
                </div>

                <div className="w-poster-card">
                  <div className="w-poster-hero-wrap">
                    <img
                      src="/illustrations/hero-kerala.jpg"
                      alt="Kerala landscape"
                      className="w-poster-hero-img"
                    />
                    <div className="w-poster-avatar-ring">
                      <AvatarBadge avatarId={wrapped.avatarId} name={wrapped.name} size={74} />
                    </div>
                  </div>

                  <div className="w-poster-identity">
                    <h2>{wrapped.name}</h2>
                    <p>
                      {wrapped.personality.name.toUpperCase()} · {(wrapped.stats.topDistrict || wrapped.homeDistrict || 'KERALA').toUpperCase()}
                    </p>
                  </div>

                  <div className="w-poster-bento">
                    <div className="w-poster-tile" style={{ background: '#F9A8D4' }}>
                      <span>{wrapped.stats.totalVerifiedExplored > 0 ? 'EXPLORED' : 'VIEWED'}</span>
                      <strong>{wrapped.stats.totalVerifiedExplored || wrapped.stats.totalViewed} spots</strong>
                    </div>
                    <div className="w-poster-tile" style={{ background: '#C5D89D' }}>
                      <span>SAVED</span>
                      <strong>{wrapped.stats.totalSaved} places</strong>
                    </div>
                    <div className="w-poster-tile" style={{ background: '#7DD3FC' }}>
                      <span>TOP DISTRICT</span>
                      <strong>{wrapped.stats.topDistrict || 'Kerala'}</strong>
                    </div>
                    <div className="w-poster-tile" style={{ background: '#FFC700' }}>
                      <span>TRAVEL SCORE</span>
                      <strong>{wrapped.stats.totalXP} XP</strong>
                    </div>
                  </div>

                  <div className="w-poster-dest-bar">
                    <span>TOP DESTINATION</span>
                    <strong>{topDest?.name || 'Discover Kerala'}</strong>
                  </div>
                </div>

                <div className="w-poster-footer-text">
                  Discover Kerala &amp; build yours at naatilevide.in
                </div>

                <div className="w-export-toolbar" style={{ justifyContent: 'center' }}>
                  {Object.values(POSTER_FORMATS).map((fmt) => (
                    <button
                      key={fmt.key}
                      type="button"
                      className={`w-chip-btn${posterFormat === fmt.key ? ' active' : ''}`}
                      onClick={() => setPosterFormat(fmt.key)}
                    >
                      {fmt.label} ({fmt.width}×{fmt.height})
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`w-chip-btn${posterMime === 'image/png' ? ' active' : ''}`}
                    onClick={() => setPosterMime('image/png')}
                  >
                    PNG
                  </button>
                  <button
                    type="button"
                    className={`w-chip-btn${posterMime === 'image/jpeg' ? ' active' : ''}`}
                    onClick={() => setPosterMime('image/jpeg')}
                  >
                    JPEG
                  </button>
                </div>

                <div className="w-cta-row" style={{ justifyContent: 'center' }}>
                  <button type="button" className="w-btn-primary" onClick={handleShareWrapped}>
                    SHARE MY WRAPPED
                  </button>
                  <button type="button" className="w-nav-btn" onClick={handleDownloadPoster}>
                    DOWNLOAD MY WRAPPED
                  </button>
                  <a
                    className="w-nav-btn"
                    style={{ textDecoration: 'none' }}
                    href={`https://wa.me/?text=${encodeURIComponent(`Check out my Naatilevide Kerala Wrapped 2026! ${shareUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    WhatsApp
                  </a>
                  <button type="button" className="w-nav-btn" onClick={handleCopyUrl}>
                    Copy Link
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="w-story-footer">
          <button
            type="button"
            className="w-nav-btn"
            disabled={slideIdx === 0}
            style={{ opacity: slideIdx === 0 ? 0.45 : 1 }}
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
          >
            ← Prev
          </button>
          <span style={{ fontSize: 12, fontWeight: 800 }}>
            {slideIdx + 1} / 7 · naatilevide.in
          </span>
          {slideIdx < 6 ? (
            <button
              type="button"
              className="w-nav-btn"
              onClick={() => setSlideIdx((i) => Math.min(6, i + 1))}
            >
              Next →
            </button>
          ) : (
            <Link to="/wrapped/" className="w-nav-btn" style={{ textDecoration: 'none' }}>
              Live Profile
            </Link>
          )}
        </div>

        {toast && (
          <div style={{ position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)', background: '#151515', color: '#fff', padding: '10px 18px', borderRadius: 999, fontWeight: 700, zIndex: 90 }}>
            {toast}
          </div>
        )}
      </div>
    );
  }

  // Landing Page (/wrapped/2026/)
  return (
    <div className="wrapped-page">
      <div className="w-blob w-blob-1" />
      <div className="w-blob w-blob-2" />
      <div className="w-blob w-blob-3" />

      <div className="w-landing-shell">
        <header className="w-topbar">
          <Link to="/" className="w-brand-link">
            <img src="/icon.svg" alt="Naatilevide" />
            <span>Naatilevide?</span>
          </Link>
          <div className="w-topbar-actions">
            <Link to="/wrapped/" className="w-pill-link">
              Live Profile & XP
            </Link>
            <Link to="/" className="w-pill-link">
              Explore Kerala
            </Link>
          </div>
        </header>

        <main className="w-landing-grid">
          <div>
            <span className="w-year-badge">NAATILEVIDE · KERALA WRAPPED 2026</span>
            <h1 className="w-landing-title">
              YOUR KERALA.<br />
              <span>YOUR JOURNEY.</span><br />
              YOUR 2026.
            </h1>
            <p className="w-landing-sub">Every place has a story. 2026 was yours.</p>
            <p className="w-landing-desc">
              Discover the places you explored, memories you created, and destinations that made your year special.
            </p>
            <div className="w-cta-row">
              <button type="button" className="w-btn-primary" onClick={handleReveal}>
                REVEAL MY WRAPPED →
              </button>
              <Link to="/" className="w-btn-secondary">
                Explore Kerala
              </Link>
            </div>
          </div>

          <div className="w-hero-card">
            <img
              src="/illustrations/hero-kerala.jpg"
              alt="Kerala backwaters and hills illustration"
              className="w-hero-img"
            />
            <div className="w-hero-chip-row">
              <div className="w-hero-user">
                <AvatarBadge avatarId={wrapped.avatarId} name={wrapped.name} size={46} />
                <div>
                  <strong>{wrapped.name}</strong>
                  <span>{wrapped.personality.name}</span>
                </div>
              </div>
              <span className="w-xp-pill">{wrapped.stats.totalXP} XP</span>
            </div>
          </div>
        </main>

        <footer style={{ fontSize: 12, opacity: 0.78, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <span>Naatilevide? · Every place has a story.</span>
          <span>naatilevide.in/wrapped/2026/</span>
        </footer>
      </div>
    </div>
  );
}
