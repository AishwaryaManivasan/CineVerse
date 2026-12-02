// LocalStorage persistence layer for CineVerse
// Stores shortlist, recently viewed history, ratings & reviews, and user profile preferences.

const KEYS = {
  SHORTLIST: 'cineverse_shortlist_v1',
  RECENTLY_VIEWED: 'cineverse_recent_v1',
  REVIEWS: 'cineverse_reviews_v1',
  PROFILE: 'cineverse_profile_v1'
};

export const DEFAULT_PROFILE = {
  name: 'Cinema Explorer',
  avatarId: 'nebula',
  bio: 'Discovering unforgettable cinema and dramas across languages and borders.',
  preferredGenres: ['Thriller', 'Drama', 'Sci-Fi'],
  preferredLanguages: ['Tamil', 'Korean', 'Thai'],
  preferredMoods: ['mind-bending', 'edge-thriller'],
  useHistoryBoost: true
};

function safeRead(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function loadShortlist() {
  const list = safeRead(KEYS.SHORTLIST, ['vikram-2022', 'parasite-2019', 'bad-genius-2017']);
  return Array.isArray(list) ? list : [];
}

export function saveShortlist(ids) {
  safeWrite(KEYS.SHORTLIST, ids);
}

export function loadRecentlyViewed() {
  const items = safeRead(KEYS.RECENTLY_VIEWED, []);
  return Array.isArray(items) ? items : [];
}

export function saveRecentlyViewed(items) {
  safeWrite(KEYS.RECENTLY_VIEWED, items.slice(0, 24));
}

export function loadReviews() {
  const reviews = safeRead(KEYS.REVIEWS, {});
  return reviews && typeof reviews === 'object' ? reviews : {};
}

export function saveReviews(reviewsMap) {
  safeWrite(KEYS.REVIEWS, reviewsMap);
}

export function loadProfile() {
  const stored = safeRead(KEYS.PROFILE, null);
  if (!stored || typeof stored !== 'object') {
    return { ...DEFAULT_PROFILE };
  }
  return {
    ...DEFAULT_PROFILE,
    ...stored,
    preferredGenres: Array.isArray(stored.preferredGenres)
      ? stored.preferredGenres
      : DEFAULT_PROFILE.preferredGenres,
    preferredLanguages: Array.isArray(stored.preferredLanguages)
      ? stored.preferredLanguages
      : DEFAULT_PROFILE.preferredLanguages,
    preferredMoods: Array.isArray(stored.preferredMoods)
      ? stored.preferredMoods
      : DEFAULT_PROFILE.preferredMoods
  };
}

export function saveProfile(profile) {
  safeWrite(KEYS.PROFILE, profile);
}

export function resetAllUserData() {
  try {
    Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore
  }
}
