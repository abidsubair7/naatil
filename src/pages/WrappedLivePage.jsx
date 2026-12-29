import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import TravelerCard3D from '../components/TravelerCard3D';
import { districts } from '../data/places';
import {
  WRAPPED_YEAR,
  computeWrappedData,
  readPrivacySettings,
  readYearlySnapshots,
  savePrivacySettings,
} from '../utils/wrappedEngine';
import '../styles/wrapped.css';

export default function WrappedLivePage() {
  const [selectedYear, setSelectedYear] = useState(WRAPPED_YEAR);
  const [isPublic, setIsPublic] = useState(() => readPrivacySettings().isPublic);
  const [privacyBusy, setPrivacyBusy] = useState(false);

  const liveData = useMemo(() => computeWrappedData(selectedYear), [selectedYear]);
  const snapshots = useMemo(() => readYearlySnapshots(), []);
  const availableYears = useMemo(() => {
    const yrs = new Set([WRAPPED_YEAR, ...Object.keys(snapshots).map(Number).filter(Boolean)]);
    return [...yrs].sort((a, b) => b - a);
  }, [snapshots]);

  useEffect(() => {
    document.title = 'Naatilevide? · Live Travel Wrapped Profile';
  }, []);

  const handleTogglePrivacy = async () => {
    const next = !isPublic;
    setIsPublic(next);
    savePrivacySettings(next);
    setPrivacyBusy(true);
    try {
      await fetch(`/api/wrapped?year=${selectedYear}&action=privacy`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: liveData.playerId, isPublic: next }),
      });
    } catch {
      // local setting already saved
    } finally {
      setPrivacyBusy(false);
    }
  };

  const exploredDistrictSet = new Set(liveData.stats.districtsExploredList);

  return (
    <div className="wrapped-page">
      <div className="w-blob w-blob-1" />
      <div className="w-blob w-blob-2" />

      <div className="w-live-container">
        <header className="w-topbar" style={{ marginBottom: 24 }}>
          <Link to="/" className="w-brand-link">
            <img src="/icon.svg" alt="Naatilevide" />
            <span>Naatilevide?</span>
          </Link>
          <div className="w-topbar-actions">
            <Link to={`/wrapped/${selectedYear}/`} className="w-btn-primary" style={{ padding: '9px 16px', fontSize: 12 }}>
              Open {selectedYear} Wrapped Story
            </Link>
            <Link to="/" className="w-pill-link">
              Explore Kerala
            </Link>
          </div>
        </header>

        {/* Interactive 3D Traveler Card + Controls */}
        <div className="w-story-card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'center', gap: 20 }}>
            <TravelerCard3D
              name={liveData.name}
              avatarId={liveData.avatarId}
              homeDistrict={liveData.homeDistrict}
              personalityName={liveData.personality.name}
              totalXP={liveData.stats.totalXP}
              savedCount={liveData.stats.totalSaved}
              verifiedCount={liveData.stats.totalVerifiedExplored}
              districtsCount={liveData.stats.districtsExploredCount}
              year={selectedYear}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <h1 style={{ margin: '0 0 4px', fontFamily: 'var(--font-serif)', fontSize: 28 }}>{liveData.name}</h1>
                <div style={{ fontWeight: 800, color: '#FF7548', fontSize: 14 }}>
                  {liveData.personality.name} · {liveData.stats.totalXP} XP
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                {availableYears.map((yr) => (
                  <button
                    key={yr}
                    type="button"
                    className={`w-chip-btn${selectedYear === yr ? ' active' : ''}`}
                    onClick={() => setSelectedYear(yr)}
                  >
                    {yr}
                  </button>
                ))}
                <button
                  type="button"
                  className="w-chip-btn"
                  disabled={privacyBusy}
                  onClick={handleTogglePrivacy}
                >
                  {isPublic ? 'Public Sharing: ON' : 'Public Sharing: PRIVATE'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Stats Grid */}
        <div className="w-live-grid">
          <div className="w-stat-box" style={{ background: '#FFC400' }}>
            <span className="w-stat-num">{liveData.stats.totalVerifiedExplored}</span>
            <span className="w-stat-lbl">Verified Explored</span>
          </div>
          <div className="w-stat-box" style={{ background: '#F5A5D0' }}>
            <span className="w-stat-num">{liveData.stats.totalSaved}</span>
            <span className="w-stat-lbl">Saved Destinations</span>
          </div>
          <div className="w-stat-box" style={{ background: '#7DD3F7' }}>
            <span className="w-stat-num">
              {liveData.stats.districtsExploredCount}/{districts.length}
            </span>
            <span className="w-stat-lbl">Districts Explored</span>
          </div>
          <div className="w-stat-box" style={{ background: '#C6DDA5' }}>
            <span className="w-stat-num">{liveData.stats.totalXP}</span>
            <span className="w-stat-lbl">Total Travel XP</span>
          </div>
        </div>

        {/* Achievements */}
        <div className="w-story-card" style={{ marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 14px', fontFamily: 'var(--font-serif)', fontSize: 24 }}>
            Achievements &amp; Milestones
          </h2>
          <div className="w-badge-grid">
            {liveData.achievements.map((a) => (
              <div
                key={a.id}
                style={{
                  border: '2px solid #151515',
                  borderRadius: 18,
                  padding: 14,
                  background: a.earned ? a.badgeColor : '#FFFFFF',
                  opacity: a.earned ? 1 : 0.72,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: 15 }}>{a.title}</strong>
                  <span style={{ fontSize: 11, fontWeight: 900 }}>
                    {a.earned ? 'UNLOCKED' : `${Math.min(a.progress, a.target)}/${a.target}`}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: '#1f2937', lineHeight: 1.45 }}>{a.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 14-District Progress */}
        <div className="w-story-card" style={{ marginBottom: 20 }}>
          <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-serif)', fontSize: 24 }}>
            Kerala District Progress ({exploredDistrictSet.size}/{districts.length})
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {districts.map((d) => {
              const done = exploredDistrictSet.has(d);
              return (
                <span
                  key={d}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    fontSize: 12,
                    fontWeight: 800,
                    border: '2px solid #151515',
                    background: done ? '#C6DDA5' : '#FFFFFF',
                  }}
                >
                  {done ? '✓ ' : ''}
                  {d}
                </span>
              );
            })}
          </div>
        </div>

        {/* XP History */}
        <div className="w-story-card">
          <h2 style={{ margin: '0 0 12px', fontFamily: 'var(--font-serif)', fontSize: 24 }}>
            Recent Travel XP History
          </h2>
          {liveData.xpLedger.length ? (
            <div style={{ display: 'grid', gap: 8 }}>
              {liveData.xpLedger.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    borderRadius: 14,
                    background: '#FFFFFF',
                    border: '1.5px solid rgba(21,21,21,0.18)',
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  <span>{tx.label}</span>
                  <span style={{ color: '#124F40', fontWeight: 900 }}>+{tx.xpAmount} XP</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: 13, color: '#4b5563' }}>
              Save places (+5 XP), mark verified visits (+20 XP), and explore new districts (+50 XP) to earn Travel XP.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
