import { html, useState, useMemo } from '../utils/reactHelper.js';
import { GENRES, LANGUAGES, MOODS, AVATAR_PRESETS } from '../data/moviesDataset.js';
import { MovieCard } from './MovieCard.js';
import { FlameIcon, GemIcon, BookmarkIcon, ClockIcon, UserIcon } from './Icons.js';

export function TrendingView({
  movies,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const list = useMemo(
    () => [...movies].filter((m) => m.trending).sort((a, b) => b.trendingScore - a.trendingScore),
    [movies]
  );

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1 style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <${FlameIcon} size=${26} /> Trending This Week
          </h1>
          <p>The fastest-rising international films and dramas across CineVerse right now.</p>
        </div>
        <span className="pill">${list.length} Trending Titles</span>
      </div>

      <div className="movies-grid">
        ${list.map(
          (m) => html`
            <${MovieCard}
              key=${m.id}
              movie=${m}
              isShortlisted=${shortlistSet.has(m.id)}
              onToggleShortlist=${onToggleShortlist}
              onOpenDetails=${onOpenDetails}
              onFindSimilar=${onFindSimilar}
              effectiveRating=${getEffectiveRating(m)}
            />
          `
        )}
      </div>
    </div>
  `;
}

export function HiddenGemsView({
  movies,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const list = useMemo(
    () => [...movies].filter((m) => m.hiddenGem).sort((a, b) => getEffectiveRating(b) - getEffectiveRating(a)),
    [movies, getEffectiveRating]
  );

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1 style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <${GemIcon} size=${26} /> Hidden Gems
          </h1>
          <p>Critically beloved under-the-radar cinema and dramas from across the globe.</p>
        </div>
        <span className="pill">${list.length} Gems</span>
      </div>

      <div className="movies-grid">
        ${list.map(
          (m) => html`
            <${MovieCard}
              key=${m.id}
              movie=${m}
              isShortlisted=${shortlistSet.has(m.id)}
              onToggleShortlist=${onToggleShortlist}
              onOpenDetails=${onOpenDetails}
              onFindSimilar=${onFindSimilar}
              effectiveRating=${getEffectiveRating(m)}
            />
          `
        )}
      </div>
    </div>
  `;
}

export function ShortlistView({
  movies,
  shortlistIds,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  onClearShortlist,
  onNavigate,
  getEffectiveRating
}) {
  const shortlistedMovies = useMemo(() => {
    const map = new Map(movies.map((m) => [m.id, m]));
    return shortlistIds.map((id) => map.get(id)).filter(Boolean);
  }, [movies, shortlistIds]);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1 style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <${BookmarkIcon} size=${26} filled=${true} /> My Shortlist
          </h1>
          <p>Saved permanently in localStorage and used to enrich your personalized AI recommendations.</p>
        </div>

        <div style=${{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="pill">${shortlistedMovies.length} Saved</span>
          ${shortlistedMovies.length > 0
            ? html`
                <button type="button" className="btn btn-secondary btn-sm" onClick=${onClearShortlist}>
                  Clear Shortlist
                </button>
              `
            : null}
        </div>
      </div>

      ${shortlistedMovies.length === 0
        ? html`
            <div className="empty-state">
              <h3 style=${{ margin: '0 0 8px', color: '#fff' }}>Your shortlist is empty</h3>
              <p style=${{ margin: '0 0 18px' }}>
                Click the bookmark icon on any movie or drama card to save it for later.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick=${() => onNavigate('browse')}>
                Browse Catalog
              </button>
            </div>
          `
        : html`
            <div className="movies-grid">
              ${shortlistedMovies.map(
                (m) => html`
                  <${MovieCard}
                    key=${m.id}
                    movie=${m}
                    isShortlisted=${shortlistSet.has(m.id)}
                    onToggleShortlist=${onToggleShortlist}
                    onOpenDetails=${onOpenDetails}
                    onFindSimilar=${onFindSimilar}
                    effectiveRating=${getEffectiveRating(m)}
                  />
                `
              )}
            </div>
          `}
    </div>
  `;
}

export function RecentlyViewedView({
  movies,
  recentEntries,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  onClearRecent,
  onNavigate,
  getEffectiveRating
}) {
  const recentMovies = useMemo(() => {
    const map = new Map(movies.map((m) => [m.id, m]));
    return recentEntries
      .map((entry) => ({ movie: map.get(entry.id), viewedAt: entry.viewedAt }))
      .filter((x) => Boolean(x.movie));
  }, [movies, recentEntries]);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1 style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <${ClockIcon} size=${26} /> Recently Viewed
          </h1>
          <p>Titles you explored recently—automatically tracked in localStorage.</p>
        </div>

        <div style=${{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span className="pill">${recentMovies.length} Viewed</span>
          ${recentMovies.length > 0
            ? html`
                <button type="button" className="btn btn-secondary btn-sm" onClick=${onClearRecent}>
                  Clear History
                </button>
              `
            : null}
        </div>
      </div>

      ${recentMovies.length === 0
        ? html`
            <div className="empty-state">
              <h3 style=${{ margin: '0 0 8px', color: '#fff' }}>No viewing history yet</h3>
              <p style=${{ margin: '0 0 18px' }}>
                Open any movie or drama detail view to log it here automatically.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick=${() => onNavigate('home')}>
                Discover Titles
              </button>
            </div>
          `
        : html`
            <div className="movies-grid">
              ${recentMovies.map(
                ({ movie }) => html`
                  <${MovieCard}
                    key=${movie.id}
                    movie=${movie}
                    isShortlisted=${shortlistSet.has(movie.id)}
                    onToggleShortlist=${onToggleShortlist}
                    onOpenDetails=${onOpenDetails}
                    onFindSimilar=${onFindSimilar}
                    effectiveRating=${getEffectiveRating(movie)}
                  />
                `
              )}
            </div>
          `}
    </div>
  `;
}

export function ProfileView({
  profile,
  onSaveProfile,
  onResetAllData,
  shortlistCount,
  recentCount,
  totalReviewsCount
}) {
  const [draft, setDraft] = useState(profile);
  const [savedFlag, setSavedFlag] = useState(false);

  const togglePref = (field, val) => {
    setDraft((prev) => {
      const current = prev[field] || [];
      const next = current.includes(val) ? current.filter((x) => x !== val) : [...current, val];
      return { ...prev, [field]: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2500);
  };

  const avatar = AVATAR_PRESETS.find((a) => a.id === draft.avatarId) || AVATAR_PRESETS[0];

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1 style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <${UserIcon} size=${26} /> User Profile & AI Preferences
          </h1>
          <p>Customize your taste profile. Changes immediately update your TF-IDF "Recommended For You" feed.</p>
        </div>
      </div>

      <div className="glass-panel" style=${{ marginBottom: '22px' }}>
        <div style=${{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '18px' }}>
          <div style=${{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style=${{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: avatar.bg,
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.9rem',
                boxShadow: '0 8px 24px rgba(124, 58, 237, 0.4)'
              }}
            >
              ${avatar.emoji}
            </div>
            <div>
              <h2 style=${{ margin: 0, fontFamily: 'var(--font-display)' }}>${draft.name || 'Cinema Explorer'}</h2>
              <p style=${{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>${draft.bio}</p>
            </div>
          </div>

          <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <span className="pill">${shortlistCount} Shortlisted</span>
            <span className="pill pill-neutral">${recentCount} Recently Viewed</span>
            <span className="pill pill-gold">${totalReviewsCount} Reviews Written</span>
          </div>
        </div>
      </div>

      <form className="glass-panel" onSubmit=${handleSubmit} style=${{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="ai-grid-2">
          <div>
            <label className="form-label" htmlFor="profile-name">Display Name</label>
            <input
              id="profile-name"
              type="text"
              className="form-control"
              value=${draft.name}
              onInput=${(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>

          <div>
            <span className="form-label">Avatar Theme</span>
            <div className="chip-group">
              ${AVATAR_PRESETS.map(
                (av) => html`
                  <button
                    key=${av.id}
                    type="button"
                    className=${`filter-chip ${draft.avatarId === av.id ? 'selected' : ''}`}
                    onClick=${() => setDraft({ ...draft, avatarId: av.id })}
                  >
                    ${av.emoji} ${av.label}
                  </button>
                `
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="profile-bio">Bio</label>
          <input
            id="profile-bio"
            type="text"
            className="form-control"
            value=${draft.bio}
            onInput=${(e) => setDraft({ ...draft, bio: e.target.value })}
          />
        </div>

        <div>
          <span className="form-label">Preferred Genres</span>
          <div className="chip-group">
            ${GENRES.map(
              (g) => html`
                <button
                  key=${g}
                  type="button"
                  className=${`filter-chip ${(draft.preferredGenres || []).includes(g) ? 'selected' : ''}`}
                  onClick=${() => togglePref('preferredGenres', g)}
                >
                  ${g}
                </button>
              `
            )}
          </div>
        </div>

        <div>
          <span className="form-label">Preferred Languages</span>
          <div className="chip-group">
            ${LANGUAGES.map(
              (l) => html`
                <button
                  key=${l}
                  type="button"
                  className=${`filter-chip ${(draft.preferredLanguages || []).includes(l) ? 'selected' : ''}`}
                  onClick=${() => togglePref('preferredLanguages', l)}
                >
                  ${l}
                </button>
              `
            )}
          </div>
        </div>

        <div>
          <span className="form-label">Preferred Moods</span>
          <div className="chip-group">
            ${MOODS.map(
              (m) => html`
                <button
                  key=${m.id}
                  type="button"
                  className=${`filter-chip ${(draft.preferredMoods || []).includes(m.id) ? 'selected' : ''}`}
                  onClick=${() => togglePref('preferredMoods', m.id)}
                >
                  ${m.emoji} ${m.label}
                </button>
              `
            )}
          </div>
        </div>

        <label style=${{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.9rem' }}>
          <input
            type="checkbox"
            checked=${draft.useHistoryBoost}
            onChange=${(e) => setDraft({ ...draft, useHistoryBoost: e.target.checked })}
          />
          <span>Automatically learn from My Shortlist and Recently Viewed titles in TF-IDF recommendations</span>
        </label>

        <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--border-subtle)' }}>
          <div style=${{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button type="submit" className="btn btn-primary">
              Save Preferences
            </button>
            ${savedFlag ? html`<span className="pill pill-emerald">Preferences Saved ✓</span>` : null}
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style=${{ color: '#fda4af' }}
            onClick=${onResetAllData}
          >
            Reset All Local Data
          </button>
        </div>
      </form>
    </div>
  `;
}
