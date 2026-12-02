import { html, useState, useMemo, useEffect } from '../utils/reactHelper.js';
import { MOODS } from '../data/moviesDataset.js';
import { MovieCard } from './MovieCard.js';

export function MoodExplorerView({
  recommender,
  initialMoodId,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const [activeMoodId, setActiveMoodId] = useState(initialMoodId || MOODS[0].id);

  useEffect(() => {
    if (initialMoodId) setActiveMoodId(initialMoodId);
  }, [initialMoodId]);

  const activeMood = useMemo(
    () => MOODS.find((m) => m.id === activeMoodId) || MOODS[0],
    [activeMoodId]
  );

  const moodResults = useMemo(() => {
    return recommender.recommendPersonalized({
      moods: [activeMood.id],
      freeText: activeMood.keywords,
      useHistoryBoost: false,
      topK: 16
    }).results;
  }, [recommender, activeMood]);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>Explore By Mood</h1>
          <p>
            Select your mood and let CineVerse’s TF-IDF engine curate international films and dramas tuned to that emotional tone.
          </p>
        </div>
        <span className="pill">${activeMood.emoji} ${activeMood.label}</span>
      </div>

      <div className="moods-grid" style=${{ marginBottom: '28px' }}>
        ${MOODS.map(
          (mood) => html`
            <button
              key=${mood.id}
              type="button"
              className=${`mood-card ${mood.id === activeMood.id ? 'active' : ''}`}
              onClick=${() => setActiveMoodId(mood.id)}
            >
              <div className="mood-accent-bar" style=${{ background: mood.gradient }} />
              <div className="mood-card-top">
                <span>${mood.emoji}</span>
                <span>${mood.label}</span>
              </div>
              <p className="mood-card-desc">${mood.description}</p>
            </button>
          `
        )}
      </div>

      <div className="section-header">
        <div className="section-title-group">
          <h2>${activeMood.emoji} Best Matches for "${activeMood.label}"</h2>
          <p className="section-subtitle">${activeMood.description}</p>
        </div>
      </div>

      <div className="movies-grid">
        ${moodResults.map(
          (rec) => html`
            <${MovieCard}
              key=${rec.movie.id}
              movie=${rec.movie}
              isShortlisted=${shortlistSet.has(rec.movie.id)}
              onToggleShortlist=${onToggleShortlist}
              onOpenDetails=${onOpenDetails}
              onFindSimilar=${onFindSimilar}
              matchPercent=${rec.matchPercent}
              sharedTerms=${rec.sharedTerms}
              effectiveRating=${getEffectiveRating(rec.movie)}
            />
          `
        )}
      </div>
    </div>
  `;
}
