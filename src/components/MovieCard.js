import { html } from '../utils/reactHelper.js';
import { PosterArt } from './PosterArt.js';
import { BookmarkIcon, StarIcon, SparklesIcon } from './Icons.js';

export function MovieCard({
  movie,
  isShortlisted,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  matchPercent = null,
  sharedTerms = null,
  effectiveRating = null
}) {
  const displayRating = effectiveRating !== null ? effectiveRating : movie.rating;

  return html`
    <article className="movie-card animate-in">
      <div className="poster-wrap" onClick=${() => onOpenDetails(movie)} role="button" tabIndex="0">
        <${PosterArt} movie=${movie} compact=${true} />

        <div className="poster-top-badges">
          <div style=${{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            <span className="rating-badge">
              <${StarIcon} size=${12} />
              ${Number(displayRating).toFixed(1)}
            </span>
            ${matchPercent !== null
              ? html`
                  <span className="match-badge" title="TF-IDF Cosine Similarity Match">
                    ${matchPercent}% Match
                  </span>
                `
              : null}
          </div>

          <button
            type="button"
            className=${`shortlist-float-btn ${isShortlisted ? 'saved' : ''}`}
            onClick=${(e) => {
              e.stopPropagation();
              onToggleShortlist(movie.id);
            }}
            aria-label=${isShortlisted ? `Remove ${movie.title} from shortlist` : `Add ${movie.title} to shortlist`}
            title=${isShortlisted ? 'Remove from Shortlist' : 'Add to My Shortlist'}
          >
            <${BookmarkIcon} size=${15} filled=${isShortlisted} />
          </button>
        </div>

        <div className="poster-overlay-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick=${(e) => {
              e.stopPropagation();
              onOpenDetails(movie);
            }}
          >
            View Details
          </button>
          ${onFindSimilar
            ? html`
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${(e) => {
                    e.stopPropagation();
                    onFindSimilar(movie);
                  }}
                >
                  <${SparklesIcon} size=${13} />
                  Similar (AI)
                </button>
              `
            : null}
        </div>
      </div>

      <div className="movie-card-body">
        <h3 className="movie-card-title" onClick=${() => onOpenDetails(movie)} title=${movie.title}>
          ${movie.title}
        </h3>
        <div className="movie-card-meta">
          <span>${movie.year}</span>
          <span>•</span>
          <span>${movie.country}</span>
          <span>•</span>
          <span>${movie.type === 'Drama Series' ? 'Series' : 'Film'}</span>
        </div>
        <div className="movie-card-genres">${movie.genres.slice(0, 3).join(' • ')}</div>

        ${sharedTerms && sharedTerms.length > 0
          ? html`
              <div className="shared-terms-row" title="Top matching TF-IDF terms">
                ${sharedTerms.slice(0, 3).map(
                  (t) => html`<span key=${t.term} className="shared-term-chip">${t.term}</span>`
                )}
              </div>
            `
          : null}
      </div>
    </article>
  `;
}
