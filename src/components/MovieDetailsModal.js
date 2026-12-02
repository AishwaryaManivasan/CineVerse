import { html, useState, useEffect, useMemo } from '../utils/reactHelper.js';
import { MOODS } from '../data/moviesDataset.js';
import { PosterArt } from './PosterArt.js';
import { MovieCard } from './MovieCard.js';
import {
  CloseIcon,
  BookmarkIcon,
  PlayIcon,
  SparklesIcon,
  StarIcon
} from './Icons.js';

export function MovieDetailsModal({
  movie,
  initialShowTrailer = false,
  recommender,
  shortlistSet,
  onToggleShortlist,
  onClose,
  onSelectMovie,
  onSelectActor,
  onOpenAILabWithMovie,
  reviews,
  onAddReview,
  onDeleteReview,
  profileName,
  getEffectiveRating
}) {
  const [showTrailerEmbed, setShowTrailerEmbed] = useState(initialShowTrailer);
  const [starRating, setStarRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [reviewerName, setReviewerName] = useState(profileName || 'Cinema Explorer');

  useEffect(() => {
    setShowTrailerEmbed(initialShowTrailer);
    setReviewText('');
    setStarRating(5);
  }, [movie?.id, initialShowTrailer]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const similarRecs = useMemo(() => {
    if (!movie) return [];
    return recommender.recommendSimilar(movie.id, 6);
  }, [movie, recommender]);

  const movieTopTerms = useMemo(() => {
    if (!movie) return [];
    return recommender.getMovieTopTerms(movie.id, 6);
  }, [movie, recommender]);

  if (!movie) return null;

  const isSaved = shortlistSet.has(movie.id);
  const movieReviews = reviews[movie.id] || [];
  const effectiveRating = getEffectiveRating(movie);
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${movie.title} ${movie.year} official trailer`
  )}`;
  const moodMap = new Map(MOODS.map((m) => [m.id, m]));

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;
    onAddReview(movie.id, {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: reviewerName.trim() || 'Cinema Explorer',
      rating: starRating,
      comment: reviewText.trim(),
      createdAt: new Date().toLocaleDateString()
    });
    setReviewText('');
  };

  return html`
    <div
      className="modal-backdrop"
      onClick=${(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label=${`${movie.title} details`}
    >
      <div className="modal-dialog">
        <button type="button" className="modal-close-btn" onClick=${onClose} aria-label="Close movie details">
          <${CloseIcon} size=${18} />
        </button>

        <!-- Hero Section -->
        <div className="modal-hero">
          <div className="modal-poster-box">
            <${PosterArt} movie=${movie} />
          </div>

          <div style=${{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="pill">${movie.type}</span>
              <span className="pill pill-neutral">${movie.language}</span>
              <span className="pill pill-neutral">${movie.country}</span>
              <span className="pill pill-gold">
                <${StarIcon} size=${12} /> ${effectiveRating.toFixed(1)} / 10
                ${movieReviews.length > 0 ? ` (${movieReviews.length} user review${movieReviews.length > 1 ? 's' : ''})` : ''}
              </span>
            </div>

            <div>
              <h2
                style=${{
                  margin: 0,
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(1.5rem, 2.8vw, 2.2rem)',
                  fontWeight: 800
                }}
              >
                ${movie.title}
              </h2>
              ${movie.originalTitle && movie.originalTitle !== movie.title
                ? html`<div style=${{ color: 'var(--purple-400)', fontSize: '0.95rem', marginTop: '3px' }}>
                    ${movie.originalTitle}
                  </div>`
                : null}
            </div>

            <div style=${{ fontSize: '0.88rem', color: 'var(--text-muted)', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <span>Release Year: <strong style=${{ color: '#fff' }}>${movie.year}</strong></span>
              <span>•</span>
              <span>Duration: <strong style=${{ color: '#fff' }}>${movie.duration}</strong></span>
              <span>•</span>
              <span>Director: <strong style=${{ color: '#fff' }}>${movie.director}</strong></span>
            </div>

            <p style=${{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65, fontSize: '0.95rem' }}>
              ${movie.description}
            </p>

            <div>
              <div className="form-label" style=${{ marginBottom: '6px' }}>Genres & Moods</div>
              <div className="chip-group">
                ${movie.genres.map((g) => html`<span key=${g} className="pill">${g}</span>`)}
                ${(movie.moods || []).map((mid) => {
                  const mo = moodMap.get(mid);
                  return mo
                    ? html`<span key=${mid} className="pill pill-emerald">${mo.emoji} ${mo.label}</span>`
                    : null;
                })}
              </div>
            </div>

            <div>
              <div className="form-label" style=${{ marginBottom: '6px' }}>Cast (Click an actor to search)</div>
              <div className="chip-group">
                ${movie.cast.map(
                  (actor) => html`
                    <button
                      key=${actor}
                      type="button"
                      className="cast-pill"
                      onClick=${() => {
                        onClose();
                        onSelectActor(actor);
                      }}
                    >
                      ${actor}
                    </button>
                  `
                )}
              </div>
            </div>

            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick=${() => setShowTrailerEmbed((prev) => !prev)}
              >
                <${PlayIcon} size=${15} />
                ${showTrailerEmbed ? 'Hide Trailer Player' : 'Play Official Trailer'}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick=${() => onToggleShortlist(movie.id)}
              >
                <${BookmarkIcon} size=${15} filled=${isSaved} />
                ${isSaved ? 'Saved in Shortlist' : 'Add to My Shortlist'}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick=${() => {
                  onClose();
                  onOpenAILabWithMovie(movie);
                }}
              >
                <${SparklesIcon} size=${15} />
                Inspect in AI Engine
              </button>
            </div>
          </div>
        </div>

        <!-- Official Trailer Section -->
        <div className="modal-section">
          <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
            <h3 style=${{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
              Official Trailer
            </h3>
            <div style=${{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick=${() => setShowTrailerEmbed((v) => !v)}
              >
                ${showTrailerEmbed ? 'Show Preview Card' : 'Load Embedded Player'}
              </button>
              <a
                href=${youtubeSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost btn-sm"
                style=${{ color: 'var(--purple-400)' }}
              >
                Watch on YouTube ↗
              </a>
            </div>
          </div>

          ${showTrailerEmbed && movie.trailerId
            ? html`
                <div className="trailer-frame-wrap">
                  <iframe
                    className="trailer-iframe"
                    src=${`https://www.youtube-nocookie.com/embed/${movie.trailerId}?rel=0`}
                    title=${`${movie.title} Official Trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                <div style=${{ marginTop: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  If YouTube embed is blocked on your network or offline, use "Watch on YouTube ↗" above.
                </div>
              `
            : html`
                <div
                  style=${{
                    borderRadius: 'var(--radius-lg)',
                    padding: '24px',
                    border: '1px solid var(--border-purple)',
                    background: `linear-gradient(135deg, ${movie.palette?.[0] || '#140824'} 0%, #090812 100%)`,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px'
                  }}
                >
                  <div>
                    <div style=${{ fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
                      ${movie.title} (${movie.year}) — Official Trailer
                    </div>
                    <div style=${{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Click "Play Official Trailer" to load the embedded YouTube player or open directly on YouTube.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick=${() => setShowTrailerEmbed(true)}
                  >
                    <${PlayIcon} size=${15} />
                    Load Trailer Player
                  </button>
                </div>
              `}
        </div>

        <!-- Similar Recommendations (TF-IDF + Cosine Similarity) -->
        <div className="modal-section">
          <div style=${{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <div>
              <h3 style=${{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <${SparklesIcon} size=${17} />
                Similar Recommendations (TF-IDF Cosine Similarity)
              </h3>
              <p style=${{ margin: '4px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Top TF-IDF signals for <strong>${movie.title}</strong>:
                ${movieTopTerms.map((t) => ` ${t.term}`).join(' •')}
              </p>
            </div>
          </div>

          <div className="movies-grid">
            ${similarRecs.map(
              (rec) => html`
                <${MovieCard}
                  key=${rec.movie.id}
                  movie=${rec.movie}
                  isShortlisted=${shortlistSet.has(rec.movie.id)}
                  onToggleShortlist=${onToggleShortlist}
                  onOpenDetails=${onSelectMovie}
                  matchPercent=${rec.matchPercent}
                  sharedTerms=${rec.sharedTerms}
                  effectiveRating=${getEffectiveRating(rec.movie)}
                />
              `
            )}
          </div>
        </div>

        <!-- Ratings and Reviews -->
        <div className="modal-section">
          <h3 style=${{ margin: '0 0 12px', fontFamily: 'var(--font-display)', fontSize: '1.12rem' }}>
            Ratings & Reviews
          </h3>

          <form onSubmit=${handleReviewSubmit} style=${{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '18px' }}>
            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style=${{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style=${{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 600 }}>Your Rating:</span>
                <div>
                  ${[1, 2, 3, 4, 5].map(
                    (star) => html`
                      <button
                        key=${star}
                        type="button"
                        className=${`star-btn ${star <= starRating ? 'lit' : ''}`}
                        onClick=${() => setStarRating(star)}
                        aria-label=${`Rate ${star} out of 5 stars`}
                      >
                        ★
                      </button>
                    `
                  )}
                </div>
                <span className="pill pill-gold">${starRating} / 5 (${starRating * 2}.0/10)</span>
              </div>

              <div style=${{ minWidth: '200px', flex: '0 1 240px' }}>
                <input
                  type="text"
                  className="form-control"
                  value=${reviewerName}
                  onInput=${(e) => setReviewerName(e.target.value)}
                  placeholder="Your name"
                  aria-label="Reviewer name"
                />
              </div>
            </div>

            <textarea
              className="form-textarea"
              rows="3"
              placeholder=${`Share your thoughts on ${movie.title}...`}
              value=${reviewText}
              onInput=${(e) => setReviewText(e.target.value)}
            />

            <div>
              <button type="submit" className="btn btn-primary btn-sm" disabled=${!reviewText.trim()}>
                Post Review
              </button>
            </div>
          </form>

          ${movieReviews.length === 0
            ? html`
                <div style=${{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  No user reviews yet. Be the first to rate and review <strong>${movie.title}</strong>!
                </div>
              `
            : movieReviews.map(
                (rev) => html`
                  <div key=${rev.id} className="review-card">
                    <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <div style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <strong>${rev.author}</strong>
                        <span className="pill pill-gold">${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}</span>
                      </div>
                      <div style=${{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style=${{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>${rev.createdAt}</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style=${{ padding: '3px 8px', fontSize: '0.75rem', color: '#fda4af' }}
                          onClick=${() => onDeleteReview(movie.id, rev.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                    <p style=${{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      ${rev.comment}
                    </p>
                  </div>
                `
              )}
        </div>
      </div>
    </div>
  `;
}
