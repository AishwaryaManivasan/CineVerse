import { html, useState, useEffect } from '../utils/reactHelper.js';
import { LANGUAGES, MOODS } from '../data/moviesDataset.js';
import { PosterArt } from './PosterArt.js';
import { DiceIcon, PlayIcon, BookmarkIcon, SparklesIcon, StarIcon } from './Icons.js';

export function SurpriseMeView({
  movies,
  recommender,
  initialPick = null,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const [languageFilter, setLanguageFilter] = useState('Any');
  const [moodFilter, setMoodFilter] = useState('Any');
  const [pick, setPick] = useState(() => initialPick || movies[Math.floor(Math.random() * movies.length)]);
  const [rollCount, setRollCount] = useState(0);

  useEffect(() => {
    if (initialPick) setPick(initialPick);
  }, [initialPick]);

  const rollSurprise = () => {
    let pool = movies;

    if (languageFilter !== 'Any') {
      pool = pool.filter((m) => m.language === languageFilter);
    }

    if (moodFilter !== 'Any') {
      const moodRanked = recommender
        .recommendPersonalized({
          moods: [moodFilter],
          languages: languageFilter !== 'Any' ? [languageFilter] : [],
          useHistoryBoost: false,
          topK: 12
        })
        .results.map((r) => r.movie);
      if (moodRanked.length > 0) {
        pool = languageFilter !== 'Any' ? moodRanked.filter((m) => m.language === languageFilter) : moodRanked;
      }
    }

    if (pool.length === 0) pool = movies;
    const candidates = pool.length > 1 && pick ? pool.filter((m) => m.id !== pick.id) : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    setPick(chosen);
    setRollCount((c) => c + 1);
  };

  if (!pick) return null;
  const isSaved = shortlistSet.has(pick.id);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>Surprise Me</h1>
          <p>Can’t decide what to watch tonight? Let CineVerse spin up an unexpected international gem.</p>
        </div>
      </div>

      <div className="surprise-stage">
        <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', marginBottom: '20px' }}>
          <select
            className="form-select"
            style=${{ maxWidth: '210px' }}
            value=${languageFilter}
            onChange=${(e) => setLanguageFilter(e.target.value)}
            aria-label="Filter surprise pick by language"
          >
            <option value="Any">Any Language (Global)</option>
            ${LANGUAGES.map((l) => html`<option key=${l} value=${l}>${l}</option>`)}
          </select>

          <select
            className="form-select"
            style=${{ maxWidth: '240px' }}
            value=${moodFilter}
            onChange=${(e) => setMoodFilter(e.target.value)}
            aria-label="Filter surprise pick by mood"
          >
            <option value="Any">Any Mood</option>
            ${MOODS.map((m) => html`<option key=${m.id} value=${m.id}>${m.emoji} ${m.label}</option>`)}
          </select>

          <button type="button" className="btn btn-primary" onClick=${rollSurprise}>
            <${DiceIcon} size=${18} />
            Roll Another Surprise
          </button>
        </div>

        <div className="surprise-reveal-card" key=${`${pick.id}-${rollCount}`}>
          <div style=${{ borderRadius: 'var(--radius-lg)', overflow: 'hidden', aspectRatio: '2 / 3', cursor: 'pointer' }} onClick=${() => onOpenDetails(pick)}>
            <${PosterArt} movie=${pick} />
          </div>

          <div style=${{ display: 'flex', flexDirection: 'column', gap: '12px', justifyContent: 'center' }}>
            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <span className="pill">Tonight’s Mystery Pick</span>
              <span className="pill pill-neutral">${pick.language} • ${pick.country}</span>
              <span className="pill pill-gold">
                <${StarIcon} size=${12} /> ${getEffectiveRating(pick).toFixed(1)}
              </span>
            </div>

            <h2 style=${{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'clamp(1.5rem, 2.5vw, 2.1rem)' }}>
              ${pick.title}
            </h2>

            <div style=${{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              ${pick.year} • ${pick.type} • ${pick.duration} • Directed by ${pick.director}
            </div>

            <p style=${{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              ${pick.description}
            </p>

            <div className="chip-group">
              ${pick.genres.map((g) => html`<span key=${g} className="pill">${g}</span>`)}
            </div>

            <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '6px' }}>
              <button type="button" className="btn btn-primary" onClick=${() => onOpenDetails(pick, true)}>
                <${PlayIcon} size=${16} />
                Trailer & Details
              </button>
              <button type="button" className="btn btn-secondary" onClick=${() => onToggleShortlist(pick.id)}>
                <${BookmarkIcon} size=${16} filled=${isSaved} />
                ${isSaved ? 'In Shortlist' : 'Save to Shortlist'}
              </button>
              <button type="button" className="btn btn-secondary" onClick=${() => onFindSimilar(pick)}>
                <${SparklesIcon} size=${16} />
                More Like This (AI)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
