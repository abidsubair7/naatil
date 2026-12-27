import { useEffect, useState } from 'react';
import { districts } from '../data/places';
import AvatarBadge, { AVATARS } from './AvatarGraphic';

export default function ProfileModal({
  open,
  profile,
  savedPlaces,
  recentPlaces,
  onSaveProfile,
  onOpenPlace,
  onRemoveSaved,
  onOpenWrapped,
  onClose,
}) {
  const [name, setName] = useState(profile?.name || '');
  const [homeDistrict, setHomeDistrict] = useState(profile?.homeDistrict || 'All');
  const [avatarId, setAvatarId] = useState(profile?.avatarId || 'avatar-1');

  useEffect(() => {
    if (profile) {
      setName(profile.name || '');
      setHomeDistrict(profile.homeDistrict || 'All');
      setAvatarId(profile.avatarId || 'avatar-1');
    }
  }, [profile, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile({
      ...profile,
      name: name.trim() || 'Traveller',
      homeDistrict,
      avatarId,
    });
  };

  return (
    <div
      className="app-modal-backdrop open"
      id="profileModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profileTitle"
      onClick={(e) => {
        if (e.target.id === 'profileModal') onClose();
      }}
    >
      <div className="app-modal-card" style={{ padding: '24px' }}>
        <button className="app-modal-close" aria-label="Close profile" onClick={onClose}>
          ×
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' }}>
          <AvatarBadge avatarId={avatarId} name={name} size={58} />
          <div>
            <h2 id="profileTitle" style={{ margin: '0 0 2px', fontFamily: 'var(--font-serif)', fontSize: '24px' }}>
              {profile?.name || 'Traveller'}
            </h2>
            <span style={{ fontSize: '12px', color: 'var(--app-muted)', fontWeight: 600 }}>
              {homeDistrict === 'All' ? 'Exploring all of Kerala' : `From ${homeDistrict}, Kerala`}
            </span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginBottom: '18px',
          }}
        >
          <div style={{ background: 'var(--app-bg)', padding: '12px', borderRadius: '16px', textAlign: 'center' }}>
            <strong style={{ display: 'block', fontSize: '20px', fontFamily: 'var(--font-serif)' }}>
              {savedPlaces.length}
            </strong>
            <span style={{ fontSize: '11px', color: 'var(--app-muted)', fontWeight: 600 }}>Saved places</span>
          </div>
          <div style={{ background: 'var(--app-bg)', padding: '12px', borderRadius: '16px', textAlign: 'center' }}>
            <strong style={{ display: 'block', fontSize: '20px', fontFamily: 'var(--font-serif)' }}>
              {recentPlaces.length}
            </strong>
            <span style={{ fontSize: '11px', color: 'var(--app-muted)', fontWeight: 600 }}>Recently viewed</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ marginBottom: '18px' }}>
          <div style={{ marginBottom: '12px' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, marginBottom: '8px' }}>Avatar</div>
            <div className="avatar-picker-row">
              {AVATARS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  className={`avatar-pick-btn${avatarId === av.id ? ' selected' : ''}`}
                  title={av.label}
                  onClick={() => setAvatarId(av.id)}
                >
                  <img
                    src={av.src}
                    alt={av.label}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  />
                </button>
              ))}
            </div>
          </div>
          <label className="app-field">
            Display name
            <input
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className="app-field">
            Home district
            <select value={homeDistrict} onChange={(e) => setHomeDistrict(e.target.value)}>
              <option value="All">Across Kerala</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn-pill-dark" style={{ width: '100%' }}>
            Save profile
          </button>
        </form>

        {onOpenWrapped && (
          <button
            type="button"
            className="wrapped-entry-card"
            style={{ width: '100%', textAlign: 'left', margin: '0 0 18px' }}
            onClick={onOpenWrapped}
          >
            <div>
              <h4 style={{ fontSize: '15px' }}>Watch my Kerala Wrapped</h4>
              <p>Animated story cards · Ready to share</p>
            </div>
            <span className="wrapped-entry-pill">Play</span>
          </button>
        )}

        <div>
          <h4 style={{ margin: '0 0 8px', fontSize: '13px', fontWeight: 700 }}>Your saved places</h4>
          {savedPlaces.length ? (
            <div style={{ display: 'grid', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
              {savedPlaces.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    background: 'var(--app-bg)',
                    padding: '8px 12px',
                    borderRadius: '14px',
                  }}
                >
                  <button
                    type="button"
                    style={{
                      border: 0,
                      background: 'transparent',
                      textAlign: 'left',
                      cursor: 'pointer',
                      padding: 0,
                      flex: 1,
                    }}
                    onClick={() => {
                      onClose();
                      onOpenPlace(p.id);
                    }}
                  >
                    <strong style={{ display: 'block', fontSize: '12px', color: 'var(--app-ink)' }}>{p.name}</strong>
                    <span style={{ fontSize: '11px', color: 'var(--app-muted)' }}>{p.district}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-pill-light"
                    style={{ padding: '4px 10px', fontSize: '11px' }}
                    onClick={() => onRemoveSaved(p.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: '12px', color: 'var(--app-muted)' }}>
              No saved places yet. Tap ♡ on any place to add it to your profile.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
