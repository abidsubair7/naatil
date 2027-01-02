import { places, districts } from '../data/places';
import { distanceKm } from '../components/PlaceModal';

export const WRAPPED_YEAR = 2027;

const STORAGE_ACTIVITY_KEY = 'naatilevide-activity';
const STORAGE_XP_KEY = 'naatilevide-xp-ledger';
const STORAGE_SNAPSHOTS_KEY = 'naatilevide-wrapped-snapshots';
const STORAGE_PRIVACY_KEY = 'naatilevide-wrapped-privacy';

export const PERSONALITIES = {
  MOUNTAIN_SOUL: {
    key: 'MOUNTAIN_SOUL',
    name: 'The Mountain Soul',
    accent: '#1D6952',
    bg: '#C6DDA5',
    illustration: '/illustrations/wrapped-1.jpg',
    description: 'Misty tea ridges, cool hairpin bends, and sunrise viewpoints are where you feel most alive.',
  },
  BACKWATER_DRIFTER: {
    key: 'BACKWATER_DRIFTER',
    name: 'The Backwater Drifter',
    accent: '#124F40',
    bg: '#7DD3F7',
    illustration: '/illustrations/wrapped-2.jpg',
    description: 'Slow canoes, palm-fringed canals, and golden reflections on calm Kerala waters define your pace.',
  },
  HIDDEN_GEM_HUNTER: {
    key: 'HIDDEN_GEM_HUNTER',
    name: 'The Hidden Gem Hunter',
    accent: '#FF7548',
    bg: '#FFC400',
    illustration: '/illustrations/wrapped-3.jpg',
    description: 'You skip the crowded postcards to uncover quiet villages, offbeat ridges, and local secrets.',
  },
  BEACH_WANDERER: {
    key: 'BEACH_WANDERER',
    name: 'The Beach Wanderer',
    accent: '#FF7548',
    bg: '#7DD3F7',
    illustration: '/illustrations/wrapped-4.jpg',
    description: 'Salt breeze, red laterite cliffs, and Arabian Sea sunsets pulled you toward the coast.',
  },
  CULTURE_EXPLORER: {
    key: 'CULTURE_EXPLORER',
    name: 'The Culture Explorer',
    accent: '#124F40',
    bg: '#F5A5D0',
    illustration: '/illustrations/wrapped-2.jpg',
    description: 'Forts, palaces, heritage streets, and centuries-old stories shaped your Kerala journey.',
  },
  NATURE_SEEKER: {
    key: 'NATURE_SEEKER',
    name: 'The Nature Seeker',
    accent: '#1D6952',
    bg: '#C6DDA5',
    illustration: '/illustrations/wrapped-1.jpg',
    description: 'Cascading waterfalls, evergreen forests, and wild trails kept your spirit grounded in nature.',
  },
  ADVENTURE_EXPLORER: {
    key: 'ADVENTURE_EXPLORER',
    name: 'The Adventure Explorer',
    accent: '#FF7548',
    bg: '#FFC400',
    illustration: '/illustrations/wrapped-3.jpg',
    description: 'Steep treks, high dams, viewpoints, and rugged trails turned every weekend into an expedition.',
  },
};

export const PERSONALITY_ORDER = [
  'MOUNTAIN_SOUL',
  'BACKWATER_DRIFTER',
  'HIDDEN_GEM_HUNTER',
  'BEACH_WANDERER',
  'CULTURE_EXPLORER',
  'NATURE_SEEKER',
  'ADVENTURE_EXPLORER',
];

export const ACHIEVEMENT_DEFINITIONS = [
  {
    id: 'first_explorer',
    title: 'First Explorer',
    description: 'Record your first verified Kerala visit or save your first destination.',
    target: 1,
    metric: 'exploredOrSaved',
    badgeColor: '#FFC400',
  },
  {
    id: 'district_discoverer',
    title: 'District Discoverer',
    description: 'Explore places across 3 or more Kerala districts.',
    target: 3,
    metric: 'districtsExplored',
    badgeColor: '#7DD3F7',
  },
  {
    id: 'hidden_gem_hunter',
    title: 'Hidden Gem Hunter',
    description: 'Discover 3 or more offbeat villages, viewpoints, or hidden spots.',
    target: 3,
    metric: 'hiddenCount',
    badgeColor: '#FF7548',
  },
  {
    id: 'kerala_explorer',
    title: 'Kerala Explorer',
    description: 'Complete 5 verified visits across Kerala.',
    target: 5,
    metric: 'verifiedVisits',
    badgeColor: '#1D6952',
  },
  {
    id: 'weekend_wanderer',
    title: 'Weekend Wanderer',
    description: 'Log travel activity across 3 or more distinct days.',
    target: 3,
    metric: 'travelDays',
    badgeColor: '#F5A5D0',
  },
  {
    id: 'nature_lover',
    title: 'Nature Lover',
    description: 'Save or visit 4 Nature, Waterfall, or Hill Station spots.',
    target: 4,
    metric: 'natureCount',
    badgeColor: '#C6DDA5',
  },
];

export const XP_RULES = {
  SAVE_DESTINATION: 5,
  VERIFIED_VISIT: 20,
  NEW_DISTRICT: 50,
  COMPLETE_COLLECTION: 100,
};

function safeReadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function getOrCreatePlayerId() {
  try {
    let pid = localStorage.getItem('naatilevide-player-id');
    if (!pid || !/^p_[a-zA-Z0-9_-]{4,48}$/.test(pid)) {
      pid = 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      localStorage.setItem('naatilevide-player-id', pid);
    }
    return pid;
  } catch {
    return 'p_traveller_local';
  }
}

export function readUserProfile() {
  return safeReadJSON('naatilevide-profile', null);
}

export function readSavedIds() {
  const raw = safeReadJSON('naatilevide-saved', []);
  return Array.isArray(raw) ? raw.filter(Number.isInteger) : [];
}

export function readRecentIds() {
  const raw = safeReadJSON('naatilevide-recent', []);
  return Array.isArray(raw) ? raw.filter(Number.isInteger) : [];
}

export function readDailyGame() {
  const raw = safeReadJSON('naatilevide-daily-game', null);
  if (raw && typeof raw === 'object') {
    return {
      streak: Number(raw.streak) || 0,
      points: Number(raw.points) || 0,
      unlockedIds: Array.isArray(raw.unlockedIds) ? raw.unlockedIds : [],
    };
  }
  return { streak: 0, points: 0, unlockedIds: [] };
}

export function readActivityLog() {
  const raw = safeReadJSON(STORAGE_ACTIVITY_KEY, null);
  if (raw && typeof raw === 'object') {
    return {
      visited: Array.isArray(raw.visited) ? raw.visited : [],
      savedTimestamps: raw.savedTimestamps && typeof raw.savedTimestamps === 'object' ? raw.savedTimestamps : {},
      viewedTimestamps: raw.viewedTimestamps && typeof raw.viewedTimestamps === 'object' ? raw.viewedTimestamps : {},
    };
  }
  return { visited: [], savedTimestamps: {}, viewedTimestamps: {} };
}

export function readXPLedger() {
  const raw = safeReadJSON(STORAGE_XP_KEY, []);
  return Array.isArray(raw) ? raw : [];
}

export function awardXPOnce(activityType, xpAmount, referenceId, label) {
  const ledger = readXPLedger();
  const dedupeKey = `${activityType}:${referenceId}`;
  if (ledger.some((entry) => entry.dedupeKey === dedupeKey)) {
    return { awarded: false, ledger };
  }
  const nextEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dedupeKey,
    activityType,
    xpAmount,
    referenceId: String(referenceId),
    label: label || activityType,
    createdAt: new Date().toISOString(),
  };
  const nextLedger = [nextEntry, ...ledger].slice(0, 500);
  safeWriteJSON(STORAGE_XP_KEY, nextLedger);
  return { awarded: true, entry: nextEntry, ledger: nextLedger };
}

export function recordPlaceView(placeId) {
  const activity = readActivityLog();
  if (!activity.viewedTimestamps[placeId]) {
    activity.viewedTimestamps[placeId] = new Date().toISOString();
    safeWriteJSON(STORAGE_ACTIVITY_KEY, activity);
  }
}

export function recordPlaceSave(placeId, isAdding) {
  const activity = readActivityLog();
  if (isAdding) {
    if (!activity.savedTimestamps[placeId]) {
      activity.savedTimestamps[placeId] = new Date().toISOString();
      safeWriteJSON(STORAGE_ACTIVITY_KEY, activity);
    }
    const place = places.find((p) => p.id === placeId);
    awardXPOnce('SAVE_DESTINATION', XP_RULES.SAVE_DESTINATION, placeId, `Saved ${place?.name || 'destination'}`);
  }
}

export function toggleVerifiedVisit(placeId, gpsVerified = false) {
  const activity = readActivityLog();
  const place = places.find((p) => p.id === placeId);
  if (!place) return { visited: false, xpGained: 0 };

  const existingIdx = activity.visited.findIndex((v) => v.placeId === placeId);
  if (existingIdx >= 0) {
    activity.visited.splice(existingIdx, 1);
    safeWriteJSON(STORAGE_ACTIVITY_KEY, activity);
    return { visited: false, xpGained: 0 };
  }

  const nowIso = new Date().toISOString();
  activity.visited.unshift({
    placeId,
    visitedAt: nowIso,
    year: new Date(nowIso).getFullYear(),
    gpsVerified: Boolean(gpsVerified),
  });
  safeWriteJSON(STORAGE_ACTIVITY_KEY, activity);

  let xpGained = 0;
  const visitRes = awardXPOnce('VERIFIED_VISIT', XP_RULES.VERIFIED_VISIT, placeId, `Visited ${place.name}`);
  if (visitRes.awarded) xpGained += XP_RULES.VERIFIED_VISIT;

  const distRes = awardXPOnce(
    'NEW_DISTRICT',
    XP_RULES.NEW_DISTRICT,
    place.district,
    `Explored ${place.district} district`
  );
  if (distRes.awarded) xpGained += XP_RULES.NEW_DISTRICT;

  // Check category collection completion (3 verified visits in same category)
  const visitedPlaces = activity.visited
    .map((v) => places.find((p) => p.id === v.placeId))
    .filter(Boolean);
  const sameCatCount = visitedPlaces.filter((p) => p.category === place.category).length;
  if (sameCatCount >= 3) {
    const colRes = awardXPOnce(
      'COMPLETE_COLLECTION',
      XP_RULES.COMPLETE_COLLECTION,
      place.category,
      `Completed ${place.category} collection`
    );
    if (colRes.awarded) xpGained += XP_RULES.COMPLETE_COLLECTION;
  }

  return { visited: true, xpGained };
}

export function isPlaceVisited(placeId) {
  const activity = readActivityLog();
  return activity.visited.some((v) => v.placeId === placeId);
}

export function readPrivacySettings() {
  const raw = safeReadJSON(STORAGE_PRIVACY_KEY, null);
  return {
    isPublic: raw && typeof raw.isPublic === 'boolean' ? raw.isPublic : true,
  };
}

export function savePrivacySettings(isPublic) {
  safeWriteJSON(STORAGE_PRIVACY_KEY, { isPublic: Boolean(isPublic), updatedAt: new Date().toISOString() });
}

function scorePersonality(weightedPlaces) {
  const scores = {
    MOUNTAIN_SOUL: 0,
    BACKWATER_DRIFTER: 0,
    HIDDEN_GEM_HUNTER: 0,
    BEACH_WANDERER: 0,
    CULTURE_EXPLORER: 0,
    NATURE_SEEKER: 0,
    ADVENTURE_EXPLORER: 0,
  };

  weightedPlaces.forEach(({ place, weight }) => {
    const cat = (place.category || '').toLowerCase();
    const tag = (place.tag || '').toLowerCase();
    const desc = (place.description || '').toLowerCase();

    if (cat === 'hill station' || tag.includes('hill') || tag.includes('mist') || desc.includes('tea')) {
      scores.MOUNTAIN_SOUL += weight * 3;
    }
    if (tag.includes('backwater') || tag.includes('river') || tag.includes('lake') || desc.includes('backwater')) {
      scores.BACKWATER_DRIFTER += weight * 3;
    }
    if (cat === 'beach' || tag.includes('beach') || tag.includes('coast')) {
      scores.BEACH_WANDERER += weight * 3;
    }
    if (tag.includes('village') || tag.includes('hidden') || tag.includes('offbeat') || desc.includes('hidden gem')) {
      scores.HIDDEN_GEM_HUNTER += weight * 2.5;
    }
    if (cat === 'heritage' || cat === 'historical' || cat === 'museum' || tag.includes('fort') || tag.includes('palace')) {
      scores.CULTURE_EXPLORER += weight * 3;
    }
    if (cat === 'waterfall' || cat === 'nature' || tag.includes('waterfall') || tag.includes('forest') || tag.includes('wildlife')) {
      scores.NATURE_SEEKER += weight * 2.5;
    }
    if (tag.includes('trek') || tag.includes('peak') || tag.includes('viewpoint') || tag.includes('dam') || desc.includes('trekking')) {
      scores.ADVENTURE_EXPLORER += weight * 2.5;
    }
  });

  // Deterministic tie-breaking via PERSONALITY_ORDER
  let bestKey = 'NATURE_SEEKER';
  let bestScore = -1;
  for (const key of PERSONALITY_ORDER) {
    if (scores[key] > bestScore) {
      bestScore = scores[key];
      bestKey = key;
    }
  }

  const persona = PERSONALITIES[bestKey];
  const totalWeight = weightedPlaces.reduce((sum, item) => sum + item.weight, 0);
  const confidence = totalWeight > 0 ? Math.min(99, Math.round((bestScore / (totalWeight * 3)) * 100)) : 0;

  return {
    ...persona,
    score: Math.round(bestScore),
    confidence,
    reason:
      weightedPlaces.length > 0
        ? `Calculated from ${weightedPlaces.length} destinations in your activity (verified visits weighted 3×, saved 2×, viewed 1×).`
        : 'Explore and save destinations in Kerala to unlock your personalized travel personality.',
  };
}

export function computeWrappedData(year = WRAPPED_YEAR) {
  const profile = readUserProfile();
  const savedIds = readSavedIds();
  const recentIds = readRecentIds();
  const activity = readActivityLog();
  const daily = readDailyGame();
  const ledger = readXPLedger();
  const privacy = readPrivacySettings();

  const playerId = getOrCreatePlayerId();
  const name = profile?.name && profile.name.trim() ? profile.name.trim() : 'Traveller';
  const usernameSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'traveller';
  const avatarId = profile?.avatarId || 'avatar-1';

  const visitedForYear = activity.visited.filter((v) => !v.year || v.year === year);
  const visitedIds = visitedForYear.map((v) => v.placeId);

  const visitedSet = new Set(visitedIds);
  const savedSet = new Set(savedIds);
  const viewedSet = new Set(recentIds);

  const allInteractedIds = [...new Set([...visitedIds, ...savedIds, ...recentIds])];
  const interactedPlaces = allInteractedIds
    .map((id) => places.find((p) => p.id === id))
    .filter(Boolean);

  const visitedPlaces = visitedIds.map((id) => places.find((p) => p.id === id)).filter(Boolean);
  const savedPlaces = savedIds.map((id) => places.find((p) => p.id === id)).filter(Boolean);
  const viewedPlaces = recentIds.map((id) => places.find((p) => p.id === id)).filter(Boolean);

  const hasActivity = interactedPlaces.length > 0 || daily.points > 0;

  // Weighted places for statistics & personality
  const weightedPlaces = interactedPlaces.map((place) => {
    let weight = 0;
    if (visitedSet.has(place.id)) weight += 3;
    if (savedSet.has(place.id)) weight += 2;
    if (viewedSet.has(place.id)) weight += 1;
    return { place, weight };
  });

  // District counts (prioritize verified visits + saved)
  const districtScore = {};
  const categoryScore = {};
  weightedPlaces.forEach(({ place, weight }) => {
    districtScore[place.district] = (districtScore[place.district] || 0) + weight;
    categoryScore[place.category] = (categoryScore[place.category] || 0) + weight;
  });

  const sortedDistricts = Object.entries(districtScore).sort((a, b) => b[1] - a[1]);
  const sortedCategories = Object.entries(categoryScore).sort((a, b) => b[1] - a[1]);

  const districtsExploredList = [...new Set([...visitedPlaces, ...savedPlaces].map((p) => p.district))];
  const allDistrictsTouched = [...new Set(interactedPlaces.map((p) => p.district))];

  const topDistrict = sortedDistricts[0]?.[0] || null;
  const favouriteCategory = sortedCategories[0]?.[0] || null;

  // Top destination: highest weight (visited > saved > viewed)
  const topDestination =
    [...weightedPlaces].sort((a, b) => b.weight - a.weight)[0]?.place || null;

  // Estimated travel distance ONLY from verified/saved route coordinates (>= 2 places)
  const routePlaces = visitedPlaces.length >= 2 ? visitedPlaces : savedPlaces.length >= 2 ? savedPlaces : [];
  let totalDistanceKm = null;
  if (routePlaces.length >= 2) {
    let distSum = 0;
    for (let i = 1; i < routePlaces.length; i++) {
      distSum += distanceKm(
        routePlaces[i - 1].lat,
        routePlaces[i - 1].lng,
        routePlaces[i].lat,
        routePlaces[i].lng
      );
    }
    totalDistanceKm = Math.round(distSum);
  }

  // Verified travel days & most active month from real timestamps
  const daySet = new Set();
  const monthCounts = {};
  const recordTimestamp = (iso) => {
    if (!iso) return;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return;
    if (d.getFullYear() !== year) return;
    daySet.add(iso.slice(0, 10));
    const mName = d.toLocaleString('en-US', { month: 'long' });
    monthCounts[mName] = (monthCounts[mName] || 0) + 1;
  };

  visitedForYear.forEach((v) => recordTimestamp(v.visitedAt));
  Object.values(activity.savedTimestamps).forEach(recordTimestamp);
  Object.values(activity.viewedTimestamps).forEach(recordTimestamp);

  const travelDays = daySet.size;
  const activeMonth = Object.entries(monthCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

  // Travel XP Score: sum of deduplicated ledger + daily game points
  const ledgerXP = ledger.reduce((sum, entry) => sum + (Number(entry.xpAmount) || 0), 0);
  const totalXP = ledgerXP + daily.points;

  const personality = scorePersonality(weightedPlaces);

  // Achievements calculation
  const hiddenCount = interactedPlaces.filter((p) => {
    const t = (p.tag || '').toLowerCase();
    return t.includes('village') || t.includes('hidden') || t.includes('offbeat');
  }).length;
  const natureCount = [...new Set([...visitedPlaces, ...savedPlaces])].filter((p) =>
    ['Nature', 'Waterfall', 'Hill Station'].includes(p.category)
  ).length;

  const metricValues = {
    exploredOrSaved: visitedPlaces.length + savedPlaces.length,
    districtsExplored: allDistrictsTouched.length,
    hiddenCount,
    verifiedVisits: visitedPlaces.length,
    travelDays,
    natureCount,
  };

  const achievements = ACHIEVEMENT_DEFINITIONS.map((def) => {
    const progress = metricValues[def.metric] || 0;
    return {
      ...def,
      progress,
      earned: progress >= def.target,
    };
  });

  return {
    year,
    playerId,
    name,
    usernameSlug,
    avatarId,
    homeDistrict: profile?.homeDistrict && profile.homeDistrict !== 'All' ? profile.homeDistrict : topDistrict || 'Kerala',
    isPublic: privacy.isPublic,
    hasActivity,
    stats: {
      totalVerifiedExplored: visitedPlaces.length,
      totalViewed: viewedPlaces.length,
      totalSaved: savedPlaces.length,
      districtsExploredCount: districtsExploredList.length || allDistrictsTouched.length,
      districtsExploredList: districtsExploredList.length ? districtsExploredList : allDistrictsTouched,
      totalKeralaDistricts: districts.length,
      topDistrict,
      topDestination,
      totalDistanceKm,
      travelDays,
      activeMonth,
      favouriteCategory,
      totalXP,
      ledgerXP,
      dailyPoints: daily.points,
      dailyStreak: daily.streak,
      unlockedCount: daily.unlockedCount,
    },
    personality,
    achievements,
    xpLedger: ledger.slice(0, 20),
    categoryBreakdown: sortedCategories.slice(0, 5),
    districtBreakdown: sortedDistricts.slice(0, 6),
    generatedAt: new Date().toISOString(),
  };
}

export function saveYearlySnapshot(wrappedData) {
  const snapshots = safeReadJSON(STORAGE_SNAPSHOTS_KEY, {});
  // Preserve previous years without overwriting them; update current year snapshot
  snapshots[String(wrappedData.year)] = {
    year: wrappedData.year,
    name: wrappedData.name,
    usernameSlug: wrappedData.usernameSlug,
    avatarId: wrappedData.avatarId,
    isPublic: wrappedData.isPublic,
    stats: {
      ...wrappedData.stats,
      topDestination: wrappedData.stats.topDestination
        ? {
            id: wrappedData.stats.topDestination.id,
            name: wrappedData.stats.topDestination.name,
            district: wrappedData.stats.topDestination.district,
            category: wrappedData.stats.topDestination.category,
            image: wrappedData.stats.topDestination.image,
          }
        : null,
    },
    personality: {
      key: wrappedData.personality.key,
      name: wrappedData.personality.name,
      description: wrappedData.personality.description,
      reason: wrappedData.personality.reason,
    },
    achievementsEarned: wrappedData.achievements.filter((a) => a.earned).map((a) => a.id),
    generatedAt: wrappedData.generatedAt,
  };
  safeWriteJSON(STORAGE_SNAPSHOTS_KEY, snapshots);
  return snapshots;
}

export function readYearlySnapshots() {
  return safeReadJSON(STORAGE_SNAPSHOTS_KEY, {});
}
