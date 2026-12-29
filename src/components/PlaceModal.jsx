import { useEffect, useRef } from 'react';

export function distanceKm(lat1, lon1, lat2, lon2) {
  const toRad = (value) => (value * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * earthRadius * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function PlaceModal({
  place,
  userCoordinates,
  isSaved,
  isVisited,
  onToggleSave,
  onToggleVisited,
  onClose,
  onShare,
}) {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = place ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [place]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const el = mapElRef.current;
    if (!place || !el || !window.L) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = window.L.map(el, {
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    }).setView([place.lat, place.lng], 12);
    mapInstanceRef.current = map;

    window.L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
      { maxZoom: 18 }
    ).addTo(map);

    const pinIcon = window.L.divIcon({
      className: 'detail-pin',
      html: '<div style="width:18px;height:18px;border-radius:50%;background:#124b3f;border:3px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.3);"></div>',
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    window.L.marker([place.lat, place.lng], { icon: pinIcon }).addTo(map);

    const t = setTimeout(() => map.invalidateSize(), 180);
    return () => {
      clearTimeout(t);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [place]);

  const distanceText =
    place && userCoordinates
      ? `${distanceKm(userCoordinates.latitude, userCoordinates.longitude, place.lat, place.lng).toFixed(1)} km away`
      : null;

  return (
    <div
      className={`app-modal-backdrop${place ? ' open' : ''}`}
      id="placeModal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target.id === 'placeModal') onClose();
      }}
    >
      <div className="app-modal-card detail-sheet-card">
        {place && (
          <>
            {/* Top Hero Image */}
            <div className="detail-hero">
              <img id="modalImage" src={place.image} alt={place.name} />
              <div className="detail-hero-gradient" />

              <button
                type="button"
                className="detail-back-btn"
                id="modalClose"
                aria-label="Close"
                onClick={onClose}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m15 18-6-6 6-6" />
                </svg>
              </button>

              <span className="detail-brand-badge" aria-hidden="true">
                <img src="/icon.svg" alt="" width="22" height="22" style={{ borderRadius: '50%' }} />
              </span>

              <div className="detail-hero-bottom">
                <div>
                  <div className="detail-hero-pills">
                    <span>{place.category}</span>
                    {place.tag && place.tag !== place.category && <span>{place.tag}</span>}
                    {distanceText && <span>{distanceText}</span>}
                  </div>
                  <h3 id="modalTitle">
                    {place.name},<br />
                    {place.district}
                  </h3>
                </div>
                <button
                  type="button"
                  className={`detail-heart-btn${isSaved ? ' saved' : ''}`}
                  aria-label={isSaved ? 'Remove from saved' : 'Save place'}
                  onClick={() => onToggleSave(place.id)}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill={isSaved ? 'currentColor' : 'none'}
                    stroke="currentColor"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m12 20-1.5-1.4C5.4 14 2 10.9 2 7.1A4.9 4.9 0 0 1 7 2a5.4 5.4 0 0 1 5 3.1A5.4 5.4 0 0 1 17 2a4.9 4.9 0 0 1 5 5.1c0 3.8-3.4 6.9-8.5 11.5L12 20Z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* White Overlapping Sheet Body */}
            <div className="detail-sheet-body">
              <div className="sheet-handle" />

              <div className="detail-facts-strip">
                <div className="detail-fact-tile">
                  <small>District</small>
                  <strong>{place.district}</strong>
                </div>
                <div className="detail-fact-tile">
                  <small>Category</small>
                  <strong>{place.category}</strong>
                </div>
                <div className="detail-fact-tile">
                  <small>Distance</small>
                  <strong>{distanceText ? distanceText.replace(' away', '') : 'Kerala'}</strong>
                </div>
              </div>

              <div className="detail-desc-head">
                <h4>About this place</h4>
              </div>

              <p id="modalDescription" className="detail-desc-text">
                {place.description}
              </p>

              <div className="detail-map-head">
                <h4>Map</h4>
                <span>
                  {place.lat.toFixed(4)}, {place.lng.toFixed(4)}
                </span>
              </div>

              <div className="detail-map-box">
                <div ref={mapElRef} className="detail-leaflet-map" aria-label={`Map of ${place.name}`} />
              </div>

              <div className="detail-cta-row">
                <a
                  className="detail-primary-cta"
                  id="directionLink"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.name}, ${place.district}, Kerala, India`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="3 11 22 2 13 21 11 13 3 11" />
                  </svg>
                  <span>Get directions</span>
                </a>
                <button
                  type="button"
                  className="detail-share-btn"
                  id="modalVisited"
                  onClick={() => onToggleVisited && onToggleVisited(place.id)}
                  style={isVisited ? { background: '#124b3f', color: '#fff', borderColor: '#124b3f' } : undefined}
                >
                  <span>{isVisited ? '✓ Visited' : 'Mark Visited (+20 XP)'}</span>
                </button>
                <button
                  type="button"
                  className="detail-share-btn"
                  id="modalShare"
                  aria-label="Share place"
                  onClick={() => onShare(place.id)}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="18" cy="5" r="3" />
                    <circle cx="6" cy="12" r="3" />
                    <circle cx="18" cy="19" r="3" />
                    <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                  </svg>
                  <span>Share</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
