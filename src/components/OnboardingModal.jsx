import { useState } from 'react';
import { places, districts } from '../data/places';
import { AVATARS } from './AvatarGraphic';

const STARTER_PLACES = places.slice(0, 6);

export default function OnboardingModal({ onComplete }) {
  const [name, setName] = useState('');
  const [homeDistrict, setHomeDistrict] = useState('Kozhikode');
  const [avatarId, setAvatarId] = useState('avatar-1');
  const [selectedPlaceIds, setSelectedPlaceIds] = useState([1, 2]);
  const [error, setError] = useState('');

  const togglePlace = (id) => {
    setSelectedPlaceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError('Please enter your name to continue.');
      return;
    }
    onComplete(
      {
        name: cleanName,
        homeDistrict,
        avatarId,
        createdAt: new Date().toISOString(),
      },
      selectedPlaceIds
    );
  };

  const handleSkip = () => {
    onComplete(
      {
        name: 'Traveller',
        homeDistrict: 'All',
        avatarId: 'avatar-1',
        createdAt: new Date().toISOString(),
      },
      []
    );
  };

  return (
    <div
      className="app-modal-backdrop open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboardingTitle"
    >
      <div className="app-modal-card onboarding-card">
        {/* Top Illustrated Banner */}
        <div className="onboarding-banner">
          <img
            src="/illustrations/hero-kerala.jpg"
            alt="Kerala landscape illustration"
            className="onboarding-banner-img"
          />
          <div className="onboarding-banner-overlay" />
          <div className="onboarding-banner-top">
            <span className="onboarding-logo-pill">
              <img src="/logo-primary.svg" alt="Naatilevide?" />
            </span>
            <button type="button" className="onboarding-skip-btn" onClick={handleSkip}>
              Skip
            </button>
          </div>
        </div>

        {/* Overlapping Sheet Body */}
        <div className="onboarding-body">
          <div className="sheet-handle" />
          <h2 id="onboardingTitle" className="onboarding-title">
            Welcome to Kerala!
          </h2>
          <p className="onboarding-sub">
            Personalise your travel guide with your name and a few favourite spots.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="onboarding-fields-row">
              <label className="app-field">
                Your name
                <input
                  type="text"
                  maxLength={40}
                  placeholder="e.g. Abid"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError('');
                  }}
                  autoFocus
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
            </div>

            {error && (
              <p style={{ margin: '-4px 0 10px', fontSize: '12px', color: '#dc2626', fontWeight: 700 }}>
                {error}
              </p>
            )}

            <div className="onboarding-picks" style={{ marginBottom: '14px' }}>
              <div className="onboarding-picks-label">
                <span>Choose your avatar</span>
              </div>
              <div className="avatar-picker-row">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    className={`avatar-pick-btn${avatarId === av.id ? ' selected' : ''}`}
                    title={av.label}
                    aria-label={av.label}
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

            <div className="onboarding-picks">
              <div className="onboarding-picks-label">
                <span>Pick places to save</span>
                <strong>{selectedPlaceIds.length} selected</strong>
              </div>
              <div className="onboarding-chips">
                {STARTER_PLACES.map((p) => {
                  const active = selectedPlaceIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`onboarding-place-chip${active ? ' active' : ''}`}
                      onClick={() => togglePlace(p.id)}
                    >
                      <img src={p.image} alt="" />
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button type="submit" className="onboarding-submit-btn">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
              </svg>
              <span>Start exploring Kerala</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
