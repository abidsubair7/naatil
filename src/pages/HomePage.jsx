import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  isPlaceVisited,
  recordPlaceSave,
  recordPlaceView,
  toggleVerifiedVisit,
} from '../utils/wrappedEngine';
import { places, districts } from '../data/places';
import InstallPrompt from '../components/InstallPrompt';
import KeralaMap from '../components/KeralaMap';
import MiniRouteMap from '../components/MiniRouteMap';
import PlaceModal, { distanceKm } from '../components/PlaceModal';
import OnboardingModal from '../components/OnboardingModal';
import ProfileModal from '../components/ProfileModal';
import DailyGame from '../components/DailyGame';
import AvatarBadge from '../components/AvatarGraphic';
import WrappedModal from '../components/WrappedModal';
import '../styles/webapp.css';

const INITIAL_VISIBLE_PLACES = 24;
const PLACES_PER_LOAD = 24;
const NAATILEVIDE_CONTACT_EMAIL = 'naatilevide.in@gmail.com';

const CATEGORY_CHIPS = [
  { key: 'All', label: 'All' },
  { key: 'Hill Station', label: 'Hill Stations' },
  { key: 'Waterfall', label: 'Waterfalls' },
  { key: 'Beach', label: 'Beaches' },
  { key: 'Nature', label: 'Nature' },
  { key: 'Heritage', label: 'Heritage' },
];

const FOOD_TYPES = [
  'Kerala meals',
  'Local breakfast',
  'Seafood',
  'Tea & snacks',
  'Traditional sweets',
  'Popular restaurants',
];

const ACTIVITY_TYPES = [
  'Trekking',
  'Camping',
  'Boating',
  'Kayaking',
  'Wildlife',
  'Cycling',
  'Waterfall trails',
  'Adventure activities',
];

const mapsSearch = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
const webSearch = (q) => 'https://www.google.com/search?q=' + encodeURIComponent(q);

function readStore(key, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

export default function HomePage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('explore'); // 'explore' | 'map' | 'favs' | 'plan'
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeDistrict, setActiveDistrict] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [visiblePlacesCount, setVisiblePlacesCount] = useState(INITIAL_VISIBLE_PLACES);
  const [listView, setListView] = useState(false);

  const [userCoordinates, setUserCoordinates] = useState(null);
  const [userLocationLabel, setUserLocationLabel] = useState('');
  const [nearbyMode, setNearbyMode] = useState(false);
  const [nearbyStatus, setNearbyStatus] = useState('');

  const [savedIds, setSavedIds] = useState(() => {
    const raw = readStore('naatilevide-saved', []);
    return Array.isArray(raw) ? raw.filter(Number.isInteger) : [];
  });
  const [recentIds, setRecentIds] = useState(() => {
    const raw = readStore('naatilevide-recent', []);
    return Array.isArray(raw) ? raw : [];
  });

  const [modalPlaceId, setModalPlaceId] = useState(null);
  const [visitTick, setVisitTick] = useState(0);
  const [userProfile, setUserProfile] = useState(() => readStore('naatilevide-profile', null));
  const [profileOpen, setProfileOpen] = useState(false);
  const [wrappedOpen, setWrappedOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimerRef = useRef(null);

  // Map bottom-sheet trip builder
  const [tripDays, setTripDays] = useState(2);
  const [mustSeeIds, setMustSeeIds] = useState([1, 3]);
  const [sheetItinerary, setSheetItinerary] = useState(null);

  // Suggest & Report forms
  const [suggestName, setSuggestName] = useState('');
  const [suggestDistrict, setSuggestDistrict] = useState('');
  const [suggestDetails, setSuggestDetails] = useState('');
  const [reportPlace, setReportPlace] = useState('');
  const [reportDetails, setReportDetails] = useState('');

  // OpenStreetMap search
  const [osmQuery, setOsmQuery] = useState('');
  const [osmStatus, setOsmStatus] = useState("Search OpenStreetMap's Kerala place data. Internet required.");
  const [osmResults, setOsmResults] = useState([]);
  const [osmLoading, setOsmLoading] = useState(false);
  const osmLastRequestAtRef = useRef(0);

  // Nearby Discovery
  const [nearbyRadius, setNearbyRadius] = useState(25);
  const [nearbyDiscoveryStatus, setNearbyDiscoveryStatus] = useState(
    'Allow location access to find nearby destinations.'
  );
  const [nearbyDiscoveryResults, setNearbyDiscoveryResults] = useState([]);
  const [nearbyDiscoveryOrigin, setNearbyDiscoveryOrigin] = useState(null);

  // Plan tools
  const [seasonPlaceId, setSeasonPlaceId] = useState(places[0]?.id ?? 1);
  const [foodDistrict, setFoodDistrict] = useState('All');
  const [foodType, setFoodType] = useState(FOOD_TYPES[0]);
  const [activityDistrict, setActivityDistrict] = useState('All');
  const [activityType, setActivityType] = useState(ACTIVITY_TYPES[0]);
  const [eventDistrict, setEventDistrict] = useState('All');
  const [eventMonth, setEventMonth] = useState('');
  const [assistantDays, setAssistantDays] = useState(2);
  const [assistantBudget, setAssistantBudget] = useState(3000);
  const [assistantType, setAssistantType] = useState('All');
  const [assistantDistrict, setAssistantDistrict] = useState('All');
  const [itineraryPlan, setItineraryPlan] = useState(null);

  const districtNames = useMemo(() => [...new Set(places.map((p) => p.district))].sort(), []);
  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  useEffect(() => {
    document.title = 'Naatilevide? – Explore Kerala Tourism, Hidden Places & Travel Destinations';
    const params = new URLSearchParams(window.location.search);
    const placeParam = Number(params.get('place'));
    if (placeParam && places.some((p) => p.id === placeParam)) {
      setModalPlaceId(placeParam);
    }
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setToastVisible(true);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastVisible(false), 2200);
  };

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem('naatilevide-saved', JSON.stringify(next));
      recordPlaceSave(id, !exists);
      showToast(exists ? 'Removed from favourites' : 'Added to favourites (+5 XP)');
      return next;
    });
  };

  const handleToggleVisited = (id) => {
    const res = toggleVerifiedVisit(id, Boolean(userCoordinates));
    setVisitTick((t) => t + 1);
    if (res.visited) {
      showToast(res.xpGained > 0 ? `Marked visited! +${res.xpGained} XP` : 'Marked as visited');
    } else {
      showToast('Removed visited mark');
    }
  };

  const openPlace = (id) => {
    recordPlaceView(id);
    setRecentIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, 8);
      localStorage.setItem('naatilevide-recent', JSON.stringify(next));
      return next;
    });
    setModalPlaceId(id);
  };

  const sharePlace = async (id) => {
    const p = places.find((x) => x.id === id);
    if (!p) return;
    const url = `${window.location.href.split('#')[0]}#place-${id}`;
    const data = {
      title: `${p.name} · Naatilevide`,
      text: `${p.name}, ${p.district}, Kerala. ${p.description}`,
      url,
    };
    try {
      if (navigator.share) await navigator.share(data);
      else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(data.text + '\n' + url);
        showToast('Place details copied');
      } else {
        showToast('Sharing is not supported in this browser');
      }
    } catch (err) {
      if (err.name !== 'AbortError') showToast('Could not share this place');
    }
  };

  const filteredPlaces = useMemo(() => {
    let list = places.filter(
      (p) =>
        (activeCategory === 'All' || p.category === activeCategory) &&
        (activeDistrict === 'All' || p.district === activeDistrict) &&
        `${p.name} ${p.district} ${p.category} ${p.tag}`.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (userCoordinates) {
      list = list.map((p) => ({
        ...p,
        distance: distanceKm(userCoordinates.latitude, userCoordinates.longitude, p.lat, p.lng),
      }));
      if (nearbyMode) list.sort((a, b) => a.distance - b.distance);
    }
    return list;
  }, [activeCategory, activeDistrict, searchTerm, userCoordinates, nearbyMode]);

  const visiblePlaces = useMemo(
    () => filteredPlaces.slice(0, visiblePlacesCount),
    [filteredPlaces, visiblePlacesCount]
  );

  const carouselPlaces = useMemo(() => filteredPlaces.slice(0, 10), [filteredPlaces]);
  const hiddenPlaces = useMemo(
    () => places.filter((p) => ['Vagamon', 'Thenmala', 'Kumarakom', 'Silent Valley', 'Edakkal Caves'].includes(p.name)),
    []
  );
  const mustSeeCandidates = useMemo(() => places.slice(0, 5), []);

  const resolveLocationLabel = async (latitude, longitude) => {
    setUserLocationLabel(`${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
    try {
      const url = new URL('https://nominatim.openstreetmap.org/reverse');
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('lat', String(latitude));
      url.searchParams.set('lon', String(longitude));
      url.searchParams.set('zoom', '16');
      url.searchParams.set('addressdetails', '1');
      const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const data = await res.json();
      const addr = data.address || {};
      const specific = addr.neighbourhood || addr.suburb || addr.village || addr.hamlet || addr.town;
      const area = addr.city || addr.state_district || addr.county || addr.state;
      const parts = [specific, area].filter((v, i, arr) => v && arr.indexOf(v) === i);
      if (parts.length) {
        setUserLocationLabel(parts.join(', '));
      } else if (data.display_name) {
        setUserLocationLabel(data.display_name.split(',').slice(0, 2).join(', '));
      }
    } catch {
      // keep coordinate fallback
    }
  };

  const handleNearMe = () => {
    if (!('geolocation' in navigator)) {
      showToast('Location is not supported by this browser.');
      return;
    }
    setNearbyStatus('Finding places near you…');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setUserCoordinates(coords);
        resolveLocationLabel(coords.latitude, coords.longitude);
        setNearbyMode(true);
        setNearbyStatus('Sorted by distance from you');
        showToast('Showing nearest places first');
      },
      (error) => {
        const msg =
          error.code === 1
            ? 'Location permission denied'
            : 'Could not get your location';
        setNearbyStatus('');
        showToast(msg);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const toggleMustSee = (id) => {
    setMustSeeIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const buildSheetTrip = () => {
    const selected = places.filter((p) => mustSeeIds.includes(p.id));
    const pool = [...selected, ...filteredPlaces.filter((p) => !mustSeeIds.includes(p.id))];
    const stops = pool.slice(0, Math.min(pool.length, tripDays * 2));
    setSheetItinerary({ days: tripDays, stops });
  };

  const searchKeralaOSM = async (query) => {
    const q = query.trim();
    if (!q) return;
    setOsmLoading(true);
    setOsmStatus('Searching OpenStreetMap…');
    setOsmResults([]);
    try {
      const wait = Math.max(0, 1100 - (Date.now() - osmLastRequestAtRef.current));
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('q', q + ', Kerala, India');
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('addressdetails', '1');
      url.searchParams.set('limit', '15');
      url.searchParams.set('countrycodes', 'in');
      url.searchParams.set('viewbox', '74.8,12.9,77.5,8.0');
      url.searchParams.set('bounded', '1');
      osmLastRequestAtRef.current = Date.now();
      const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('OpenStreetMap search is temporarily unavailable. Try later.');
      const items = await response.json();
      const matches = items.filter(
        (x) =>
          /kerala/i.test(x.display_name || '') ||
          (x.address && Object.values(x.address).some((v) => /kerala/i.test(String(v))))
      );
      if (!matches.length) {
        setOsmStatus('No Kerala result found. Try another spelling or nearby town.');
        return;
      }
      setOsmStatus(
        `Found ${matches.length} matching OpenStreetMap results. These are community-mapped, not individually verified listings.`
      );
      setOsmResults(matches);
    } catch (error) {
      setOsmStatus(error.message || 'Could not search OpenStreetMap. Check your connection.');
    } finally {
      setOsmLoading(false);
    }
  };

  const handleFindNearbyDiscovery = () => {
    if (!navigator.geolocation) {
      setNearbyDiscoveryStatus('Location is not supported by this browser.');
      return;
    }
    setNearbyDiscoveryStatus('Requesting your location…');
    setNearbyDiscoveryResults([]);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const origin = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        setUserCoordinates(origin);
        resolveLocationLabel(origin.latitude, origin.longitude);
        setNearbyDiscoveryOrigin(origin);
        const radius = Number(nearbyRadius);
        const nearby = places
          .map((p) => ({ ...p, distance: distanceKm(origin.latitude, origin.longitude, p.lat, p.lng) }))
          .filter((p) => p.distance <= radius)
          .sort((a, b) => a.distance - b.distance);
        setNearbyDiscoveryStatus(
          nearby.length
            ? `Found ${nearby.length} directory destinations within ${radius} km. Distances are straight-line estimates.`
            : `No directory destinations found within ${radius} km. Try a wider radius.`
        );
        setNearbyDiscoveryResults(nearby);
      },
      (err) => {
        setNearbyDiscoveryStatus(
          err.code === 1
            ? 'Location permission was denied. Allow location access in browser settings.'
            : 'Could not determine your location. Please try again.'
        );
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  const mail = (subject, body) => {
    window.location.href = `mailto:${NAATILEVIDE_CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleGenerateItinerary = () => {
    const days = Math.max(1, Math.min(14, Number(assistantDays) || 1));
    const budget = Math.max(0, Number(assistantBudget) || 0);
    let pool = places.filter(
      (p) =>
        (assistantType === 'All' || p.category === assistantType) &&
        (assistantDistrict === 'All' || p.district === assistantDistrict)
    );
    if (!pool.length) pool = places.filter((p) => assistantType === 'All' || p.category === assistantType);
    const chosen = pool.slice(0, Math.min(pool.length, days * 2));
    setItineraryPlan({ days, budget, chosen });
  };

  const savedPlacesList = useMemo(
    () => savedIds.map((id) => places.find((p) => p.id === id)).filter(Boolean),
    [savedIds]
  );
  const recentPlacesList = useMemo(
    () => recentIds.map((id) => places.find((p) => p.id === id)).filter(Boolean),
    [recentIds]
  );
  const photoPlaces = useMemo(
    () => places.filter((p) => ['Hill Station', 'Beach', 'Waterfall', 'Nature'].includes(p.category)).slice(0, 8),
    []
  );
  const selectedSeasonPlace = useMemo(
    () => places.find((x) => x.id === Number(seasonPlaceId)) || places[0],
    [seasonPlaceId]
  );
  const modalPlace = useMemo(
    () => (modalPlaceId ? places.find((x) => x.id === modalPlaceId) || null : null),
    [modalPlaceId]
  );

  const renderMapPanel = () => (
    <div className="map-screen-wrap" id="map">
      <KeralaMap places={filteredPlaces} userCoordinates={userCoordinates} onSelectPlace={openPlace} />

      <div className="map-floating-top">
        <div className="map-search-row">
          <div className="map-search-pill">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="7" />
              <path d="m16.5 16.5 4 4" />
            </svg>
            <input
              type="search"
              placeholder="Search or just ask"
              aria-label="Search map places"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            type="button"
            className="map-gps-btn"
            aria-label="Find places near me"
            title="Near me"
            onClick={handleNearMe}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M21 3 3 10.5l7.2 2.9L13.1 21 21 3Z" />
            </svg>
          </button>
        </div>

        <div className="chip-row">
          {CATEGORY_CHIPS.map((c) => (
            <button
              key={c.key}
              type="button"
              className={`filter-chip${activeCategory === c.key ? ' active' : ''}`}
              onClick={() => setActiveCategory(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      <div className="map-bottom-sheet">
        <div className="sheet-handle" />
        <h3>Build a trip from here</h3>
        <p>Tap your must-sees, we&apos;ll sneak in Kerala gems that fit</p>

        <div className="sheet-must-sees">
          {mustSeeCandidates.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`must-see-tile${mustSeeIds.includes(p.id) ? ' selected' : ''}`}
              title={p.name}
              onClick={() => toggleMustSee(p.id)}
            >
              <img src={p.image} alt={p.name} />
            </button>
          ))}
        </div>

        <div className="duration-pills">
          {[1, 2, 3].map((d) => (
            <button
              key={d}
              type="button"
              className={`duration-pill${tripDays === d ? ' active' : ''}`}
              onClick={() => {
                setTripDays(d);
                setSheetItinerary(null);
              }}
            >
              {d} {d === 1 ? 'day' : 'days'}
            </button>
          ))}
          <button
            type="button"
            className="duration-pill"
            onClick={() => setActiveTab('plan')}
          >
            More
          </button>
        </div>

        {sheetItinerary ? (
          <div style={{ textAlign: 'left', background: 'var(--app-bg)', borderRadius: '16px', padding: '10px 12px', marginBottom: '10px', fontSize: '12px' }}>
            <strong style={{ display: 'block', marginBottom: '4px' }}>
              {sheetItinerary.days}-day route ({sheetItinerary.stops.length} stops)
            </strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {sheetItinerary.stops.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className="pill-light"
                  style={{ border: '1px solid var(--app-line)', cursor: 'pointer' }}
                  onClick={() => openPlace(s.id)}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <button type="button" className="sheet-cta-btn" onClick={buildSheetTrip}>
          Build my {tripDays}-day trip
        </button>
      </div>
    </div>
  );

  const handleOnboardingComplete = (profileData, starterPlaceIds) => {
    localStorage.setItem('naatilevide-profile', JSON.stringify(profileData));
    setUserProfile(profileData);
    if (starterPlaceIds.length) {
      setSavedIds((prev) => {
        const merged = [...new Set([...prev, ...starterPlaceIds])];
        localStorage.setItem('naatilevide-saved', JSON.stringify(merged));
        return merged;
      });
    }
    showToast(`Welcome, ${profileData.name}!`);
  };

  const handleSaveProfile = (updated) => {
    localStorage.setItem('naatilevide-profile', JSON.stringify(updated));
    setUserProfile(updated);
    setProfileOpen(false);
    showToast('Profile updated');
  };

  return (
    <div className="app-shell">
      <InstallPrompt />
      {!userProfile && <OnboardingModal onComplete={handleOnboardingComplete} />}

      {/* MAP TAB (Full-screen edge-to-edge) */}
      {activeTab === 'map' && renderMapPanel()}

      {/* EXPLORE HERO (Full-bleed Scenic Illustrated Header) */}
      {activeTab === 'explore' && (
        <section className="scenic-hero">
          <img
            src="/illustrations/hero-kerala.jpg"
            alt=""
            className="scenic-hero-svg"
            aria-hidden="true"
          />

          <div className="scenic-hero-inner">
            <div className="scenic-topbar">
              <div>
                <h1 className="scenic-greeting">
                  {userProfile?.name && userProfile.name !== 'Traveller'
                    ? `Hello, ${userProfile.name}!`
                    : 'Hello, Traveller!'}
                </h1>
                {userCoordinates && userLocationLabel && (
                  <div className="scenic-location-pill">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.2" />
                    </svg>
                    <span>{userLocationLabel}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                className="app-brand-pill"
                onClick={() => setProfileOpen(true)}
                aria-label="Open user profile"
              >
                <AvatarBadge avatarId={userProfile?.avatarId} name={userProfile?.name} size={28} />
                <span>{userProfile?.name || 'Profile'}</span>
              </button>
            </div>

            <div className="scenic-search-pill">
              <img
                src="/icon.svg"
                alt="Naatilevide"
                width="38"
                height="38"
                style={{ borderRadius: '50%', flexShrink: 0, display: 'block' }}
              />
              <input
                id="searchInput"
                type="search"
                placeholder="Search Kerala places..."
                aria-label="Search destinations"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type="button"
                className="search-peeker"
                title="Open your profile"
                aria-label="Open your profile"
                onClick={() => setProfileOpen(true)}
              >
                <img
                  src="/illustrations/search-peeker.png"
                  alt=""
                  className="search-peeker-png"
                />
              </button>
            </div>
          </div>
        </section>
      )}

      <div className={activeTab === 'explore' ? 'scenic-sheet' : ''}>
      <div className="app-container">
        {/* Top App Bar (shown on Favs / Plan tabs) */}
        {activeTab !== 'map' && activeTab !== 'explore' && (
          <header className="app-topbar">
            <div>
              <h1 className="app-greeting">
                {userProfile?.name && userProfile.name !== 'Traveller' ? (
                  <>
                    Hi, {userProfile.name}
                    <span>.</span>
                  </>
                ) : (
                  <>
                    Naatilevide<span>?</span> Say less
                  </>
                )}
              </h1>
            </div>
            <button
              type="button"
              className="app-brand-pill"
              onClick={() => setProfileOpen(true)}
              aria-label="Open user profile"
            >
              <AvatarBadge avatarId={userProfile?.avatarId} name={userProfile?.name} size={28} />
              <span>{userProfile?.name || 'Profile'}</span>
            </button>
          </header>
        )}

        {/* EXPLORE TAB */}
        {activeTab === 'explore' && (
          <div>
              {/* Nearby Places Green Card (Full-width Illustrated Background) */}
              <div className="nearby-banner-card">
                <img
                  src="/illustrations/nearby-banner-bg.jpg"
                  alt=""
                  className="nearby-banner-bg"
                  aria-hidden="true"
                />
                <div className="nearby-banner-scrim" aria-hidden="true" />
                <div className="nearby-banner-copy">
                  <h3>Nearby places</h3>
                  <p>{nearbyStatus || 'Turn on your location service'}</p>
                  <button
                    type="button"
                    className="nearby-banner-btn"
                    id="nearbyBtn"
                    onClick={handleNearMe}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
                      <circle cx="12" cy="10" r="2.2" />
                    </svg>
                    <span>{nearbyMode ? 'Location enabled' : 'Turn on location'}</span>
                  </button>
                </div>
              </div>

              {/* Walks / Places Near You Carousel */}
              <div className="app-section-head">
                <h3 className="app-section-title">Places near you</h3>
                <button
                  type="button"
                  className="app-see-all"
                  onClick={() => document.getElementById('directorySection')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  See all &rsaquo;
                </button>
              </div>
              <div className="cards-carousel">
                {carouselPlaces.map((p) => (
                  <article key={p.id} className="photo-story-card" onClick={() => openPlace(p.id)}>
                    <img src={p.image} alt={p.name} loading="lazy" />
                    <button
                      type="button"
                      className={`photo-story-save${savedSet.has(p.id) ? ' saved' : ''}`}
                      aria-label={`Save ${p.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSave(p.id);
                      }}
                    >
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={savedSet.has(p.id) ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m12 20-1.5-1.4C5.4 14 2 10.9 2 7.1A4.9 4.9 0 0 1 7 2a5.4 5.4 0 0 1 5 3.1A5.4 5.4 0 0 1 17 2a4.9 4.9 0 0 1 5 5.1c0 3.8-3.4 6.9-8.5 11.5L12 20Z" />
                      </svg>
                    </button>
                    <div className="photo-story-overlay">
                      <div className="photo-story-badges">
                        <span>{p.category}</span>
                        <span className="dark">{p.district}</span>
                      </div>
                      <h4>{p.name}</h4>
                      <p>{p.description}</p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Up Next Featured Route Ticket */}
              <div className="app-section-kicker" style={{ marginTop: '18px' }}>Up next</div>
              <div className="up-next-card" onClick={() => openPlace(1)}>
                <div className="up-next-stamp">
                  <img
                    src="/illustrations/up-next-hills.jpg"
                    alt=""
                    className="up-next-art"
                    aria-hidden="true"
                  />
                </div>
                <div className="up-next-info">
                  <span className="up-next-eyebrow">CURATED ROUTE · 4 STOPS</span>
                  <h2 className="up-next-title">Idukki misty hills tour</h2>
                  <div className="up-next-pills">
                    <span className="pill-dark" style={{ background: 'var(--app-green)' }}>14 districts</span>
                    <span className="pill-light">{places.length} spots</span>
                  </div>
                  <div className="up-next-trail" aria-label="Route stops: Kanthalloor, Munnar, Vagamon">
                    <span><i style={{ background: '#2563eb' }} />Kanthalloor</span>
                    <b aria-hidden="true" />
                    <span><i style={{ background: '#f0784b' }} />Munnar</span>
                    <b aria-hidden="true" />
                    <span><i style={{ background: '#124b3f' }} />Vagamon</span>
                  </div>
                </div>
                <div className="up-next-map-wrap">
                  <MiniRouteMap />
                  <span className="up-next-map-tag">Route</span>
                </div>
              </div>

              <div className="feature-banners-row">
                {/* Daily Naatilevide? Challenge Teaser */}
                <div className="daily-teaser-card" onClick={() => setActiveTab('play')}>
                  <div>
                    <h4>Daily Naatilevide? Game</h4>
                    <p>Guess today&apos;s Kerala destination &amp; build your daily streak</p>
                  </div>
                  <button type="button" className="daily-teaser-cta">
                    Play now
                  </button>
                </div>

                {/* Personalized Kerala Wrapped 2026 */}
                <div className="wrapped-entry-card" onClick={() => navigate('/wrapped/2026/')}>
                  <div>
                    <h4>
                      {userProfile?.name && userProfile.name !== 'Traveller'
                        ? `${userProfile.name}'s Kerala Wrapped 2026`
                        : 'Your Kerala Wrapped 2026'}
                    </h4>
                    <p>7-slide interactive story, travel personality &amp; shareable poster</p>
                  </div>
                  <button type="button" className="wrapped-entry-pill">
                    Reveal 2026
                  </button>
                </div>
              </div>

              {/* Hidden Kerala Avatar Cluster ("Your people were here" style) */}
              <div className="app-section-head">
                <h3 className="app-section-title">Hidden Kerala gems</h3>
                <button type="button" className="app-see-all" onClick={() => openPlace(hiddenPlaces[0]?.id || 1)}>
                  Explore &rsaquo;
                </button>
              </div>
              <div className="avatar-cluster-card" onClick={() => openPlace(hiddenPlaces[0]?.id || 1)}>
                <div className="avatar-stack">
                  {hiddenPlaces.slice(0, 4).map((p) => (
                    <img key={p.id} src={p.image} alt={p.name} />
                  ))}
                </div>
                <div className="cluster-copy">
                  <strong>{hiddenPlaces.slice(0, 2).map((p) => p.name).join(', ')}</strong>
                  <span>+{Math.max(0, hiddenPlaces.length - 2)} more serene spots</span>
                </div>
                <span style={{ fontSize: '18px', color: 'var(--app-muted)' }}>&rsaquo;</span>
              </div>

              {/* Full Filterable Directory */}
              <div id="directorySection" className="app-section-head" style={{ marginTop: '28px' }}>
                <h3 className="app-section-title">All Kerala places</h3>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button type="button" className="btn-pill-light" onClick={() => setListView(false)}>
                    Grid
                  </button>
                  <button type="button" className="btn-pill-light" onClick={() => setListView(true)}>
                    List
                  </button>
                </div>
              </div>

              <div className="chip-row" style={{ marginBottom: '10px' }}>
                {CATEGORY_CHIPS.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    className={`filter-chip${activeCategory === c.key ? ' active' : ''}`}
                    onClick={() => setActiveCategory(c.key)}
                  >
                    {c.label}
                  </button>
                ))}
                <select
                  className="filter-chip"
                  id="districtFilter"
                  aria-label="Filter by district"
                  value={activeDistrict}
                  onChange={(e) => setActiveDistrict(e.target.value)}
                >
                  <option value="All">All districts</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className={`app-places-grid${listView ? ' list-view' : ''}`} id="placesGrid">
                {!filteredPlaces.length ? (
                  <div className="app-card">No places match your search. Try another place or district.</div>
                ) : (
                  visiblePlaces.map((p) => (
                    <article key={p.id} className="dir-card" onClick={() => openPlace(p.id)}>
                      <div className="dir-card-bg">
                        <img src={p.image} alt={p.name} loading="lazy" />
                      </div>
                      <button
                        type="button"
                        className={`dir-card-heart${savedSet.has(p.id) ? ' saved' : ''}`}
                        aria-label={`Save ${p.name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSave(p.id);
                        }}
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill={savedSet.has(p.id) ? 'currentColor' : 'none'}
                          stroke="currentColor"
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m12 20-1.5-1.4C5.4 14 2 10.9 2 7.1A4.9 4.9 0 0 1 7 2a5.4 5.4 0 0 1 5 3.1A5.4 5.4 0 0 1 17 2a4.9 4.9 0 0 1 5 5.1c0 3.8-3.4 6.9-8.5 11.5L12 20Z" />
                        </svg>
                      </button>
                      <div className="dir-card-overlay">
                        <h4>
                          {p.name},<br />
                          {p.district}
                        </h4>
                        <div className="dir-card-sub">
                          <span>
                            {p.category}
                            {userCoordinates ? ` · ${p.distance.toFixed(1)} km` : ` · ${p.tag}`}
                          </span>
                          <button
                            type="button"
                            className="dir-card-share"
                            onClick={(e) => {
                              e.stopPropagation();
                              sharePlace(p.id);
                            }}
                          >
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <circle cx="18" cy="5" r="3" />
                              <circle cx="6" cy="12" r="3" />
                              <circle cx="18" cy="19" r="3" />
                              <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                            </svg>
                            <span>Share</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </div>

              {filteredPlaces.length > visiblePlaces.length && (
                <div style={{ textAlign: 'center', marginTop: '18px' }}>
                  <button
                    type="button"
                    className="btn-pill-dark"
                    id="seeMorePlacesBtn"
                    onClick={() => setVisiblePlacesCount((c) => c + PLACES_PER_LOAD)}
                  >
                    See More Places ({visiblePlaces.length}/{filteredPlaces.length})
                  </button>
                </div>
              )}

              <footer className="app-footer" style={{ justifyContent: 'center' }}>
                <span>
                  Developed by{' '}
                  <a
                    href="https://www.abidsubair.pro"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 700, color: 'var(--app-green)' }}
                  >
                    Abid Subair
                  </a>
                </span>
              </footer>
          </div>
        )}

        {/* PLAY TAB (Daily Kerala Guessing Game) */}
        {activeTab === 'play' && <DailyGame onOpenPlace={openPlace} onShowToast={showToast} />}

        {/* FAVS TAB (Saved & Recently Viewed + Districts) */}
        {activeTab === 'favs' && (
          <div>
            <div className="app-grid-2">
              <div className="app-card">
                <h3>Favorites</h3>
                <p>Saved places stored locally in your browser.</p>
                {savedPlacesList.length ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {savedPlacesList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn-pill-light"
                        style={{ justifyContent: 'space-between', width: '100%' }}
                        onClick={() => openPlace(p.id)}
                      >
                        <span>{p.name}</span>
                        <span style={{ color: 'var(--app-muted)' }}>{p.district}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="favs-empty-state">
                    <div className="favs-bino-wrap" aria-hidden="true">
                      <svg
                        className="favs-bino-svg"
                        viewBox="0 0 360 220"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <clipPath id="favsLensLeft">
                            <circle cx="132" cy="116" r="39" />
                          </clipPath>
                          <clipPath id="favsLensRight">
                            <circle cx="228" cy="116" r="39" />
                          </clipPath>
                        </defs>

                        <g className="favs-character-group">
                          {/* Cap */}
                          <path
                            d="M126 66C132 32 154 20 180 20C206 20 228 32 234 66H126Z"
                            fill="#0EB553"
                          />
                          {/* Hair bangs */}
                          <path
                            d="M154 58C158 48 168 48 172 56C177 47 187 47 192 56C197 49 206 51 208 60Z"
                            fill="#1F3B2C"
                          />

                          {/* Face */}
                          <ellipse cx="180" cy="122" rx="46" ry="52" fill="#FAD09E" />
                          {/* Nose bridge */}
                          <path
                            d="M177 116C177 124 183 124 183 116"
                            stroke="#E29E6B"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                          {/* Smile / lips */}
                          <path
                            d="M170 140C173 136 177 137 180 139C183 137 187 136 190 140C186 147 174 147 170 140Z"
                            fill="#F4845F"
                          />

                          {/* Binocular Group (animated) */}
                          <g className="favs-bino-group">
                            {/* Left Hand */}
                            <path
                              d="M132 62C112 58 92 68 78 86C62 107 62 138 74 156C88 176 118 178 138 166L146 150V76L132 62Z"
                              fill="#FAD09E"
                            />
                            {/* Left Hand Fingers & Nails */}
                            <rect x="86" y="65" width="22" height="22" rx="11" fill="#FAD09E" />
                            <ellipse cx="97" cy="70" rx="8" ry="4.5" fill="#F4845F" />
                            <rect x="106" y="57" width="22" height="23" rx="11" fill="#FAD09E" />
                            <ellipse cx="117" cy="62" rx="8" ry="4.5" fill="#F4845F" />
                            <rect x="125" y="55" width="21" height="22" rx="10.5" fill="#FAD09E" />
                            <ellipse cx="135" cy="60" rx="7.5" ry="4.5" fill="#F4845F" />

                            {/* Right Hand */}
                            <path
                              d="M228 62C248 58 268 68 282 86C298 107 298 138 286 156C272 176 242 178 222 166L214 150V76L228 62Z"
                              fill="#FAD09E"
                            />
                            {/* Right Hand Fingers & Nails */}
                            <rect x="214" y="55" width="21" height="22" rx="10.5" fill="#FAD09E" />
                            <ellipse cx="225" cy="60" rx="7.5" ry="4.5" fill="#F4845F" />
                            <rect x="232" y="57" width="22" height="23" rx="11" fill="#FAD09E" />
                            <ellipse cx="243" cy="62" rx="8" ry="4.5" fill="#F4845F" />
                            <rect x="252" y="65" width="22" height="22" rx="11" fill="#FAD09E" />
                            <ellipse cx="263" cy="70" rx="8" ry="4.5" fill="#F4845F" />

                            {/* Binoculars Bridge & Frame */}
                            <rect x="160" y="88" width="40" height="28" rx="10" fill="#4E2724" />
                            <circle cx="180" cy="94" r="10" fill="#6D3B35" stroke="#4E2724" strokeWidth="3" />
                            <circle cx="180" cy="94" r="4" fill="#3B1B18" />

                            {/* Left Barrel */}
                            <circle cx="132" cy="116" r="48" fill="#4E2724" />
                            <circle cx="132" cy="116" r="41" fill="#6D3B35" />

                            {/* Right Barrel */}
                            <circle cx="228" cy="116" r="48" fill="#4E2724" />
                            <circle cx="228" cy="116" r="41" fill="#6D3B35" />

                            {/* Left Lens Scene */}
                            <g clipPath="url(#favsLensLeft)">
                              <rect x="90" y="74" width="84" height="84" fill="#D7F5A8" />
                              <g className="favs-bino-pan">
                                <g className="favs-bino-clouds">
                                  <ellipse cx="145" cy="95" rx="14" ry="7" fill="#FFFFFF" />
                                  <ellipse cx="152" cy="97" rx="10" ry="6" fill="#FFFFFF" />
                                </g>
                                <rect x="80" y="114" width="104" height="30" fill="#5A8DEE" />
                                <g className="favs-bino-waves">
                                  <path d="M104 123Q114 120 124 123" stroke="#9AC0FF" strokeWidth="2" strokeLinecap="round" />
                                  <path d="M138 127Q148 124 158 127" stroke="#9AC0FF" strokeWidth="2" strokeLinecap="round" />
                                </g>
                                <path d="M80 128C105 124 126 135 144 139C156 142 168 139 184 136V160H80V128Z" fill="#FFC83D" />
                                {/* Palm tree in left lens */}
                                <g className="favs-bino-palm">
                                  <path d="M95 86C106 88 114 96 116 106C108 102 100 98 94 98Z" fill="#1D5E2A" />
                                  <path d="M96 86C110 82 122 86 128 94C118 93 108 92 98 92Z" fill="#1D5E2A" />
                                  <path d="M98 84C106 76 118 76 124 81C115 82 107 84 100 88Z" fill="#1D5E2A" />
                                  <path d="M110 92C108 106 110 120 116 132" stroke="#1D5E2A" strokeWidth="5" strokeLinecap="round" />
                                </g>
                              </g>
                              <rect className="favs-lens-glint" x="70" y="64" width="22" height="108" rx="11" fill="#FFFFFF" opacity="0.28" />
                            </g>

                            {/* Right Lens Scene */}
                            <g clipPath="url(#favsLensRight)">
                              <rect x="186" y="74" width="84" height="84" fill="#D7F5A8" />
                              <g className="favs-bino-pan">
                                <g className="favs-bino-clouds">
                                  <ellipse cx="226" cy="94" rx="15" ry="7" fill="#FFFFFF" />
                                  <ellipse cx="218" cy="96" rx="10" ry="6" fill="#FFFFFF" />
                                </g>
                                <rect x="176" y="114" width="104" height="30" fill="#5A8DEE" />
                                <g className="favs-bino-waves">
                                  <path d="M202 125Q212 122 222 125" stroke="#9AC0FF" strokeWidth="2" strokeLinecap="round" />
                                  <path d="M236 122Q246 119 256 122" stroke="#9AC0FF" strokeWidth="2" strokeLinecap="round" />
                                </g>
                                <path d="M176 136C198 132 216 139 232 136C246 133 260 124 280 126V160H176V136Z" fill="#FFC83D" />
                              </g>
                              <rect className="favs-lens-glint" x="166" y="64" width="22" height="108" rx="11" fill="#FFFFFF" opacity="0.28" />
                            </g>
                          </g>
                        </g>
                      </svg>
                    </div>
                    <p className="favs-empty-text">No saved places yet. Tap ♡ on any place to save it.</p>
                    <button
                      type="button"
                      className="favs-empty-cta"
                      onClick={() => setActiveTab('explore')}
                    >
                      Explore Kerala places
                    </button>
                  </div>
                )}
              </div>

              <div className="app-card">
                <h3>Recently viewed</h3>
                <p>Places you opened recently.</p>
                {recentPlacesList.length ? (
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {recentPlacesList.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn-pill-light"
                        style={{ justifyContent: 'space-between', width: '100%' }}
                        onClick={() => openPlace(p.id)}
                      >
                        <span>{p.name}</span>
                        <span style={{ color: 'var(--app-muted)' }}>{p.district}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="favs-empty-state">
                    <div className="favs-bino-wrap" aria-hidden="true">
                      <svg
                        className="favs-bino-svg"
                        viewBox="0 0 360 220"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <defs>
                          <clipPath id="recentPhotoClip">
                            <rect x="194" y="42" width="84" height="68" rx="8" />
                          </clipPath>
                        </defs>

                        {/* Folded Travel Map Base */}
                        <g className="recent-map-group">
                          <path d="M58 66L118 50V162L58 178V66Z" fill="#D7F5A8" stroke="#124B3F" strokeWidth="3.5" strokeLinejoin="round" />
                          <path d="M118 50L184 68V180L118 162V50Z" fill="#EFFAD6" stroke="#124B3F" strokeWidth="3.5" strokeLinejoin="round" />
                          <path d="M184 68L244 52V164L184 180V68Z" fill="#D7F5A8" stroke="#124B3F" strokeWidth="3.5" strokeLinejoin="round" />

                          {/* Winding Backwater & Trail on Map */}
                          <path
                            d="M74 140C96 122 108 102 128 112C146 121 158 148 178 136C198 124 210 98 228 108"
                            stroke="#5A8DEE"
                            strokeWidth="6"
                            strokeLinecap="round"
                            opacity="0.7"
                          />
                          <path
                            className="recent-trail-dash"
                            d="M78 96C98 86 112 108 134 102C154 96 168 124 190 118"
                            stroke="#F4845F"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeDasharray="6 6"
                          />

                          {/* Pulsing Map Pin */}
                          <g className="recent-pin-group">
                            <circle cx="192" cy="116" r="11" fill="#F4845F" opacity="0.24" />
                            <path
                              d="M192 92C184.8 92 179 97.8 179 105C179 114.5 192 126 192 126C192 126 205 114.5 205 105C205 97.8 199.2 92 192 92Z"
                              fill="#F4845F"
                              stroke="#4E2724"
                              strokeWidth="2.5"
                            />
                            <circle cx="192" cy="105" r="4.5" fill="#FFFFFF" />
                          </g>
                        </g>

                        {/* Floating Kerala Polaroid Card */}
                        <g className="recent-photo-group">
                          <rect x="186" y="34" width="100" height="106" rx="14" fill="#FFFFFF" stroke="#4E2724" strokeWidth="3.5" />
                          <g clipPath="url(#recentPhotoClip)">
                            <rect x="194" y="42" width="84" height="68" fill="#D7F5A8" />
                            <circle cx="256" cy="58" r="9" fill="#FFC83D" />
                            <ellipse cx="218" cy="56" rx="11" ry="5" fill="#FFFFFF" />
                            <rect x="194" y="80" width="84" height="32" fill="#5A8DEE" />
                            <path d="M194 84C212 72 232 76 248 86C260 93 270 86 278 82V112H194V84Z" fill="#0EB553" />
                            <path d="M210 56C212 68 214 78 216 88" stroke="#1D5E2A" strokeWidth="4" strokeLinecap="round" />
                            <path d="M198 56C205 52 214 54 218 60" stroke="#1D5E2A" strokeWidth="3.5" strokeLinecap="round" />
                            <path d="M208 52C216 48 224 52 226 58" stroke="#1D5E2A" strokeWidth="3.5" strokeLinecap="round" />
                            <rect className="favs-lens-glint" x="176" y="34" width="22" height="96" rx="11" fill="#FFFFFF" opacity="0.28" />
                          </g>
                          <rect x="202" y="120" width="44" height="6" rx="3" fill="#FAD09E" />
                          <rect x="252" y="120" width="20" height="6" rx="3" fill="#E5EFE8" />
                        </g>

                        {/* Pocket Compass / History Clock */}
                        <g className="recent-compass-group">
                          <rect x="103" y="110" width="14" height="10" rx="4" fill="#4E2724" />
                          <circle cx="110" cy="148" r="34" fill="#4E2724" />
                          <circle cx="110" cy="148" r="27" fill="#FFFFFF" />
                          <circle cx="110" cy="148" r="22" fill="#EFFAD6" />
                          {/* Tick marks */}
                          <circle cx="110" cy="130" r="2" fill="#124B3F" />
                          <circle cx="128" cy="148" r="2" fill="#124B3F" />
                          <circle cx="110" cy="166" r="2" fill="#124B3F" />
                          <circle cx="92" cy="148" r="2" fill="#124B3F" />
                          {/* Animated Compass Needle */}
                          <g className="recent-compass-needle">
                            <polygon points="110,131 115,148 105,148" fill="#F4845F" />
                            <polygon points="110,165 115,148 105,148" fill="#124B3F" />
                            <circle cx="110" cy="148" r="4" fill="#4E2724" />
                          </g>
                        </g>
                      </svg>
                    </div>
                    <p className="favs-empty-text">No recently viewed places yet.</p>
                    <button
                      type="button"
                      className="favs-empty-cta"
                      onClick={() => setActiveTab('explore')}
                    >
                      Discover a spot
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="app-card">
              <h3>Explore by district</h3>
              <p>Jump straight to any of Kerala&apos;s 14 districts.</p>
              <div className="district-pills-grid">
                {districts.map((d) => (
                  <button
                    key={d}
                    type="button"
                    className="btn-pill-light"
                    onClick={() => {
                      setActiveDistrict(d);
                      setActiveCategory('All');
                      setActiveTab('explore');
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PLAN & CONTRIBUTE TAB (Itinerary, OSM, Nearby, Food, Activities, Events, Story, Forms, Legal) */}
        {activeTab === 'plan' && (
          <div>
            <div className="app-grid-2">
              {/* Smart Travel Assistant */}
              <div className="app-card" id="travelAssistant">
                <h3>Smart travel assistant</h3>
                <p>Build a quick Kerala itinerary from this directory.</p>
                <label className="app-field">
                  Number of days
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={assistantDays}
                    onChange={(e) => setAssistantDays(e.target.value)}
                  />
                </label>
                <label className="app-field">
                  Budget per person (₹)
                  <input
                    type="number"
                    min={0}
                    value={assistantBudget}
                    onChange={(e) => setAssistantBudget(e.target.value)}
                  />
                </label>
                <label className="app-field">
                  Preferred experience
                  <select value={assistantType} onChange={(e) => setAssistantType(e.target.value)}>
                    <option value="All">Any experience</option>
                    <option>Hill Station</option>
                    <option>Beach</option>
                    <option>Waterfall</option>
                    <option>Nature</option>
                    <option>Heritage</option>
                  </select>
                </label>
                <label className="app-field">
                  Starting district
                  <select value={assistantDistrict} onChange={(e) => setAssistantDistrict(e.target.value)}>
                    <option value="All">All districts</option>
                    {districtNames.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="btn-pill-dark" onClick={handleGenerateItinerary}>
                  Create my itinerary
                </button>
                {itineraryPlan && (
                  <div style={{ marginTop: '14px', padding: '12px', background: 'var(--app-bg)', borderRadius: '16px', fontSize: '12px' }}>
                    {!itineraryPlan.chosen.length ? (
                      'No matching places found.'
                    ) : (
                      <>
                        <strong>
                          {itineraryPlan.days}-day sample plan · ₹{itineraryPlan.budget.toLocaleString('en-IN')}
                        </strong>
                        {Array.from({ length: itineraryPlan.days }, (_, i) => {
                          const a = itineraryPlan.chosen.slice(i * 2, i * 2 + 2);
                          return (
                            <p key={i} style={{ margin: '6px 0' }}>
                              <strong>Day {i + 1}:</strong>{' '}
                              {a.length ? a.map((p) => `${p.name} (${p.district})`).join(' → ') : 'Flexible day'}
                            </p>
                          );
                        })}
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* OpenStreetMap Kerala Search */}
              <div className="app-card" id="openKeralaPlaces">
                <h3>Open map directory</h3>
                <p>Search any village, town, or landmark in Kerala via OpenStreetMap.</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    searchKeralaOSM(osmQuery);
                  }}
                >
                  <label className="app-field">
                    Place name
                    <input
                      type="search"
                      placeholder="Search a village, town or landmark…"
                      value={osmQuery}
                      onChange={(e) => setOsmQuery(e.target.value)}
                      required
                    />
                  </label>
                  <button type="submit" className="btn-pill-dark" disabled={osmLoading}>
                    Search Kerala places ↗
                  </button>
                </form>
                <p style={{ marginTop: '10px', fontSize: '12px' }}>{osmStatus}</p>
                {osmResults.length > 0 && (
                  <div style={{ display: 'grid', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                    {osmResults.map((x, idx) => {
                      const name = x.name || (x.display_name || '').split(',')[0] || 'Unnamed';
                      const lat = Number(x.lat);
                      const lon = Number(x.lon);
                      return (
                        <div key={x.osm_id || idx} style={{ padding: '10px', background: 'var(--app-bg)', borderRadius: '12px', fontSize: '12px' }}>
                          <strong>{name}</strong>
                          <div style={{ color: 'var(--app-muted)', margin: '2px 0 4px' }}>{x.display_name}</div>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat + ',' + lon)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ fontWeight: 700 }}
                          >
                            Directions ↗
                          </a>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Nearby Discovery & Season Guide */}
            <div className="app-grid-2">
              <div className="app-card" id="nearbyDiscovery">
                <h3>Nearby places &amp; services</h3>
                <p>Find destinations within your radius and open nearby essentials in Google Maps.</p>
                <label className="app-field">
                  Radius
                  <select value={nearbyRadius} onChange={(e) => setNearbyRadius(Number(e.target.value))}>
                    <option value={10}>10 km</option>
                    <option value={25}>25 km</option>
                    <option value={50}>50 km</option>
                    <option value={100}>100 km</option>
                  </select>
                </label>
                <button type="button" className="btn-pill-dark" onClick={handleFindNearbyDiscovery}>
                  Find places near me ↗
                </button>
                <p style={{ marginTop: '10px', fontSize: '12px' }}>{nearbyDiscoveryStatus}</p>
                {nearbyDiscoveryResults.length > 0 && (
                  <div style={{ display: 'grid', gap: '6px', marginBottom: '12px' }}>
                    {nearbyDiscoveryResults.slice(0, 6).map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="btn-pill-light"
                        style={{ justifyContent: 'space-between' }}
                        onClick={() => openPlace(p.id)}
                      >
                        <span>{p.name}</span>
                        <span>{p.distance.toFixed(1)} km</span>
                      </button>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                  {['restaurants', 'hospitals', 'hotels', 'ATMs'].map((cat) => (
                    <a
                      key={cat}
                      className="btn-pill-light"
                      href={
                        nearbyDiscoveryOrigin
                          ? `https://www.google.com/maps/search/${encodeURIComponent(cat)}/@${nearbyDiscoveryOrigin.latitude},${nearbyDiscoveryOrigin.longitude},12z`
                          : mapsSearch(`${cat} in Kerala`)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Nearby {cat} ↗
                    </a>
                  ))}
                </div>
              </div>

              <div className="app-card" id="seasonGuide">
                <h3>Best time &amp; weather guide</h3>
                <p>Check seasonal conditions before travelling, especially during monsoon.</p>
                <label className="app-field">
                  Destination
                  <select value={seasonPlaceId} onChange={(e) => setSeasonPlaceId(Number(e.target.value))}>
                    {places.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} · {p.district}
                      </option>
                    ))}
                  </select>
                </label>
                <p style={{ fontSize: '12px' }}>
                  {selectedSeasonPlace?.name}: conditions vary by elevation and season. Confirm local advisories before
                  travelling.
                </p>
                <a
                  className="btn-pill-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={webSearch(`${selectedSeasonPlace?.name} ${selectedSeasonPlace?.district} Kerala weather forecast today`)}
                >
                  Check current weather ↗
                </a>
              </div>
            </div>

            {/* Food, Activities, Events */}
            <div className="app-grid-2">
              <div className="app-card" id="localFood">
                <h3>Local food discovery</h3>
                <label className="app-field">
                  District
                  <select value={foodDistrict} onChange={(e) => setFoodDistrict(e.target.value)}>
                    <option value="All">All districts</option>
                    {districtNames.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                  {FOOD_TYPES.map((x) => (
                    <button
                      key={x}
                      type="button"
                      className={`filter-chip${foodType === x ? ' active' : ''}`}
                      onClick={() => setFoodType(x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <a
                  className="btn-pill-dark"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={mapsSearch(`${foodType} in ${foodDistrict === 'All' ? 'Kerala' : foodDistrict}, Kerala`)}
                >
                  Find local food ↗
                </a>
              </div>

              <div className="app-card" id="activities">
                <h3>Activities &amp; events</h3>
                <label className="app-field">
                  Activity district
                  <select value={activityDistrict} onChange={(e) => setActivityDistrict(e.target.value)}>
                    <option value="All">All districts</option>
                    {districtNames.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                  {ACTIVITY_TYPES.map((x) => (
                    <button
                      key={x}
                      type="button"
                      className={`filter-chip${activityType === x ? ' active' : ''}`}
                      onClick={() => setActivityType(x)}
                    >
                      {x}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <a
                    className="btn-pill-dark"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={mapsSearch(`${activityType} in ${activityDistrict === 'All' ? 'Kerala' : activityDistrict}, Kerala`)}
                  >
                    Explore activities ↗
                  </a>
                  <a
                    className="btn-pill-light"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={webSearch(`Kerala festivals events ${eventDistrict === 'All' ? '' : eventDistrict} ${eventMonth || ''}`)}
                  >
                    Find events ↗
                  </a>
                </div>
              </div>
            </div>

            {/* Photo Spots */}
            <div className="app-card" id="photoSpots">
              <h3>Photo spots &amp; viewpoints</h3>
              <div className="cards-carousel">
                {photoPlaces.map((p) => (
                  <a
                    key={p.id}
                    className="photo-story-card"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={mapsSearch('viewpoints photography spots near ' + p.name + ' Kerala')}
                  >
                    <img src={p.image} alt={p.name} loading="lazy" />
                    <div className="photo-story-overlay">
                      <div className="photo-story-badges">
                        <span>{p.category}</span>
                      </div>
                      <h4>{p.name}</h4>
                      <p>Find photo spots ↗</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Suggest & Report */}
            <div className="app-grid-2" id="contribute">
              <div className="app-card">
                <h3>Suggest a place</h3>
                <label className="app-field">
                  Place name
                  <input value={suggestName} onChange={(e) => setSuggestName(e.target.value)} placeholder="Enter place name" />
                </label>
                <label className="app-field">
                  District
                  <input value={suggestDistrict} onChange={(e) => setSuggestDistrict(e.target.value)} placeholder="Choose a district" />
                </label>
                <label className="app-field">
                  Details
                  <textarea rows={2} value={suggestDetails} onChange={(e) => setSuggestDetails(e.target.value)} placeholder="Locality, category or coordinates" />
                </label>
                <button
                  type="button"
                  className="btn-pill-dark"
                  onClick={() => {
                    if (!suggestName.trim()) {
                      showToast('Enter a place name');
                      return;
                    }
                    mail('Naatilevide place suggestion', `Place: ${suggestName}\nDistrict: ${suggestDistrict}\nDetails: ${suggestDetails}`);
                  }}
                >
                  Prepare suggestion email
                </button>
              </div>

              <div className="app-card">
                <h3>Report incorrect info</h3>
                <label className="app-field">
                  Place
                  <input value={reportPlace} onChange={(e) => setReportPlace(e.target.value)} placeholder="Place name" />
                </label>
                <label className="app-field">
                  What is incorrect?
                  <textarea rows={2} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Describe the correction" />
                </label>
                <button
                  type="button"
                  className="btn-pill-dark"
                  onClick={() => {
                    if (!reportPlace.trim()) {
                      showToast('Enter the place name');
                      return;
                    }
                    mail('Naatilevide correction report', `Place: ${reportPlace}\nCorrection: ${reportDetails}`);
                  }}
                >
                  Prepare correction email
                </button>
              </div>
            </div>

            {/* Support & Legal Footer */}
            <footer className="app-footer">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <img src="/logo-primary.svg" alt="Naatilevide?" style={{ width: '130px', height: '30px', objectFit: 'contain' }} />
                <a
                  href="https://buymeacoffee.com/abidsubair"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill-light"
                >
                  Buy us a chai ↗
                </a>
              </div>
              <div className="app-footer-links">
                <Link to="/blog">Travel Blog</Link>
                <Link to="/wrapped/2026/">Wrapped 2026</Link>
                <Link to="/privacy-policy">Privacy Policy</Link>
                <Link to="/terms">Terms</Link>
                <Link to="/copyright">Copyright</Link>
                <Link to="/contact">Contact</Link>
                <a href="https://www.abidsubair.pro" target="_blank" rel="noopener noreferrer">
                  Developed by <strong>Abid Subair</strong>
                </a>
              </div>
            </footer>
          </div>
        )}
      </div>
      </div>

      {/* Floating Pill Bottom Navigation Bar (Explore · Map · Favs · Plan) */}
      <nav className="floating-bottom-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={`bottom-nav-item${activeTab === 'explore' ? ' active' : ''}`}
          onClick={() => setActiveTab('explore')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
          </svg>
          <span>Explore</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item${activeTab === 'map' ? ' active' : ''}`}
          onClick={() => setActiveTab('map')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Z" />
            <path d="M9 3v15M15 6v15" />
          </svg>
          <span>Map</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item${activeTab === 'play' ? ' active' : ''}`}
          onClick={() => setActiveTab('play')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
          <span>Play</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item${activeTab === 'favs' ? ' active' : ''}`}
          onClick={() => setActiveTab('favs')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m12 20-1.5-1.4C5.4 14 2 10.9 2 7.1A4.9 4.9 0 0 1 7 2a5.4 5.4 0 0 1 5 3.1A5.4 5.4 0 0 1 17 2a4.9 4.9 0 0 1 5 5.1c0 3.8-3.4 6.9-8.5 11.5L12 20Z" />
          </svg>
          <span>Favs</span>
        </button>

        <button
          type="button"
          className={`bottom-nav-item${activeTab === 'plan' ? ' active' : ''}`}
          onClick={() => setActiveTab('plan')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 6h16M4 12h16M4 18h10" />
          </svg>
          <span>Plan</span>
        </button>
      </nav>

      <PlaceModal
        place={modalPlace}
        userCoordinates={userCoordinates}
        isSaved={modalPlace ? savedSet.has(modalPlace.id) : false}
        isVisited={modalPlace ? (visitTick >= 0 && isPlaceVisited(modalPlace.id)) : false}
        onToggleSave={toggleSave}
        onToggleVisited={handleToggleVisited}
        onClose={() => setModalPlaceId(null)}
        onShare={sharePlace}
      />

      <ProfileModal
        open={profileOpen}
        profile={userProfile}
        savedPlaces={savedPlacesList}
        recentPlaces={recentPlacesList}
        onSaveProfile={handleSaveProfile}
        onOpenPlace={openPlace}
        onRemoveSaved={toggleSave}
        onOpenWrapped={() => {
          setProfileOpen(false);
          setWrappedOpen(true);
        }}
        onClose={() => setProfileOpen(false)}
      />

      <WrappedModal
        open={wrappedOpen}
        userProfile={userProfile}
        savedIds={savedIds}
        recentIds={recentIds}
        onClose={() => setWrappedOpen(false)}
        onShowToast={showToast}
      />

      <div className={`app-toast${toastVisible ? ' show' : ''}`} id="toast" role="status">
        {toastMessage}
      </div>
    </div>
  );
}
