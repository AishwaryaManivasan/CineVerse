import { html, useRef } from '../utils/reactHelper.js';
import { MovieCard } from './MovieCard.js';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons.js';

export function CarouselRow({
  title,
  subtitle,
  icon = null,
  items,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  onSeeAll = null,
  getEffectiveRating
}) {
  const trackRef = useRef(null);

  const scrollTrack = (dir) => {
    if (!trackRef.current) return;
    trackRef.current.scrollBy({
      left: dir * 560,
      behavior: 'smooth'
    });
  };

  if (!items || items.length === 0) return null;

  return html`
    <section className="carousel-row">
      <div className="section-header">
        <div className="section-title-group">
          <h2>
            ${icon}
            <span>${title}</span>
          </h2>
          ${subtitle ? html`<p className="section-subtitle">${subtitle}</p>` : null}
        </div>

        <div style=${{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          ${onSeeAll
            ? html`
                <button type="button" className="btn btn-ghost btn-sm" onClick=${onSeeAll}>
                  See All →
                </button>
              `
            : null}
          <div className="carousel-nav-btns">
            <button
              type="button"
              className="icon-circle-btn"
              onClick=${() => scrollTrack(-1)}
              aria-label=${`Scroll ${title} left`}
            >
              <${ChevronLeftIcon} size=${16} />
            </button>
            <button
              type="button"
              className="icon-circle-btn"
              onClick=${() => scrollTrack(1)}
              aria-label=${`Scroll ${title} right`}
            >
              <${ChevronRightIcon} size=${16} />
            </button>
          </div>
        </div>
      </div>

      <div className="carousel-track-wrap">
        <div className="carousel-track" ref=${trackRef}>
          ${items.map((entry) => {
            const movie = entry.movie ? entry.movie : entry;
            const matchPercent = entry.matchPercent ?? null;
            const sharedTerms = entry.sharedTerms ?? null;

            return html`
              <${MovieCard}
                key=${movie.id}
                movie=${movie}
                isShortlisted=${shortlistSet.has(movie.id)}
                onToggleShortlist=${onToggleShortlist}
                onOpenDetails=${onOpenDetails}
                onFindSimilar=${onFindSimilar}
                matchPercent=${matchPercent}
                sharedTerms=${sharedTerms}
                effectiveRating=${getEffectiveRating ? getEffectiveRating(movie) : movie.rating}
              />
            `;
          })}
        </div>
      </div>
    </section>
  `;
}
