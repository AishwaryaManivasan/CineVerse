import { html, useState, useEffect } from '../utils/reactHelper.js';
import { PosterArt } from './PosterArt.js';
import {
  PlayIcon,
  BookmarkIcon,
  SparklesIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  StarIcon
} from './Icons.js';

export function FeaturedCarousel({
  featuredMovies,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!featuredMovies || featuredMovies.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [featuredMovies]);

  if (!featuredMovies || featuredMovies.length === 0) return null;
  const active = featuredMovies[index % featuredMovies.length];
  const [darkBg, midViolet, accent] = active.palette || ['#140824', '#7c3aed', '#c084fc'];
  const isSaved = shortlistSet.has(active.id);

  return html`
    <section className="featured-carousel" aria-label="Featured Cinema and Drama Spotlight">
      <div className="featured-slide" key=${active.id}>
        <div
          className="featured-bg-glow"
          style=${{
            background: `radial-gradient(circle at 75% 35%, ${midViolet}55, transparent 58%), radial-gradient(circle at 18% 80%, ${accent}25, transparent 55%), linear-gradient(125deg, ${darkBg} 0%, #090812 100%)`
          }}
        />

        <div className="featured-info animate-in">
          <div className="featured-badges">
            <span className="pill">Featured Spotlight</span>
            <span className="pill pill-neutral">${active.language} • ${active.country}</span>
            <span className="pill pill-gold">
              <${StarIcon} size=${12} /> ${active.rating}
            </span>
          </div>

          <h2 className="featured-title">${active.title}</h2>
          ${active.originalTitle && active.originalTitle !== active.title
            ? html`<div className="featured-original">${active.originalTitle}</div>`
            : null}

          <p className="featured-desc">${active.description}</p>

          <div className="featured-meta-line">
            <span>${active.year}</span>
            <span>•</span>
            <span>${active.type}</span>
            <span>•</span>
            <span>${active.duration}</span>
            <span>•</span>
            <span style=${{ color: 'var(--purple-400)' }}>${active.genres.join(' / ')}</span>
          </div>

          <div className="featured-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick=${() => onOpenDetails(active, true)}
            >
              <${PlayIcon} size=${16} />
              Watch Trailer & Details
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick=${() => onToggleShortlist(active.id)}
            >
              <${BookmarkIcon} size=${16} filled=${isSaved} />
              ${isSaved ? 'In Shortlist' : 'Add to Shortlist'}
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick=${() => onFindSimilar(active)}
            >
              <${SparklesIcon} size=${16} />
              Similar (AI)
            </button>
          </div>
        </div>

        <div className="featured-poster-stage">
          <div
            className="featured-poster-frame"
            style=${{ cursor: 'pointer' }}
            onClick=${() => onOpenDetails(active)}
          >
            <${PosterArt} movie=${active} />
          </div>
        </div>
      </div>

      <div className="featured-controls">
        <div className="carousel-dots">
          ${featuredMovies.map(
            (m, i) => html`
              <button
                key=${m.id}
                type="button"
                className=${`carousel-dot ${i === index ? 'active' : ''}`}
                onClick=${() => setIndex(i)}
                aria-label=${`Show featured title ${m.title}`}
              />
            `
          )}
        </div>

        <div className="carousel-nav-btns">
          <button
            type="button"
            className="icon-circle-btn"
            onClick=${() => setIndex((prev) => (prev - 1 + featuredMovies.length) % featuredMovies.length)}
            aria-label="Previous featured movie"
          >
            <${ChevronLeftIcon} size=${16} />
          </button>
          <button
            type="button"
            className="icon-circle-btn"
            onClick=${() => setIndex((prev) => (prev + 1) % featuredMovies.length)}
            aria-label="Next featured movie"
          >
            <${ChevronRightIcon} size=${16} />
          </button>
        </div>
      </div>
    </section>
  `;
}
