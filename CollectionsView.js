import { html, useState, useMemo, useEffect } from '../utils/reactHelper.js';
import { COLLECTIONS } from '../data/moviesDataset.js';
import { MovieCard } from './MovieCard.js';
import { GlobeIcon } from './Icons.js';

export function CollectionsView({
  movies,
  initialCollectionId = 'tamil',
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const [activeId, setActiveId] = useState(initialCollectionId || 'tamil');

  useEffect(() => {
    if (initialCollectionId) setActiveId(initialCollectionId);
  }, [initialCollectionId]);

  const activeCollection = useMemo(
    () => COLLECTIONS.find((c) => c.id === activeId) || COLLECTIONS[0],
    [activeId]
  );

  const collectionMovies = useMemo(() => {
    if (activeCollection.id === 'international') {
      return movies.filter((m) => m.region === 'international');
    }
    return movies.filter((m) => m.region === activeCollection.id);
  }, [movies, activeCollection]);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>Global Cinema & Drama Collections</h1>
          <p>Curated regional hubs across Tamil, Hindi, Korean, Thai, Japanese, Hollywood, and International cinema.</p>
        </div>
        <span className="pill">
          <${GlobeIcon} size=${14} /> ${COLLECTIONS.length} Regional Hubs
        </span>
      </div>

      <div className="tabs-bar" style=${{ borderRadius: 'var(--radius-lg)' }}>
        ${COLLECTIONS.map(
          (col) => html`
            <button
              key=${col.id}
              type="button"
              className=${`tab-btn ${col.id === activeCollection.id ? 'active' : ''}`}
              onClick=${() => setActiveId(col.id)}
            >
              ${col.shortLabel}
            </button>
          `
        )}
      </div>

      <div className="glass-panel" style=${{ marginBottom: '26px', borderColor: 'var(--border-purple)' }}>
        <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <div>
            <h2 style=${{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.4rem' }}>
              ${activeCollection.title}
            </h2>
            <p style=${{ margin: '6px 0 0', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
              ${activeCollection.subtitle}
            </p>
          </div>
          <span className="pill">${collectionMovies.length} Titles</span>
        </div>
      </div>

      <div className="movies-grid">
        ${collectionMovies.map(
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
