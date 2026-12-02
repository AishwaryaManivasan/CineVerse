import { html, useState, useMemo, useEffect } from '../utils/reactHelper.js';
import { GENRES, LANGUAGES, MOODS } from '../data/moviesDataset.js';
import { MovieCard } from './MovieCard.js';
import { SparklesIcon, CpuIcon } from './Icons.js';

export function AIRecommenderView({
  movies,
  recommender,
  initialMode = 'similar',
  initialMovieId = null,
  profile,
  shortlistIds,
  recentIds,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  getEffectiveRating
}) {
  const [mode, setMode] = useState(initialMode);
  const [selectedMovieId, setSelectedMovieId] = useState(initialMovieId || movies[0]?.id);
  const [selectedGenres, setSelectedGenres] = useState(profile.preferredGenres || ['Thriller', 'Drama']);
  const [selectedLanguages, setSelectedLanguages] = useState(profile.preferredLanguages || ['Tamil', 'Korean']);
  const [selectedMoods, setSelectedMoods] = useState(profile.preferredMoods || ['mind-bending']);
  const [freeText, setFreeText] = useState('');
  const [useHistoryBoost, setUseHistoryBoost] = useState(profile.useHistoryBoost);
  const [showInspector, setShowInspector] = useState(true);

  useEffect(() => {
    if (initialMovieId) {
      setSelectedMovieId(initialMovieId);
      setMode('similar');
    }
  }, [initialMovieId]);

  const corpusStats = useMemo(() => recommender.getCorpusStats(), [recommender]);

  const selectedMovie = useMemo(
    () => movies.find((m) => m.id === selectedMovieId) || movies[0],
    [movies, selectedMovieId]
  );

  const similarResults = useMemo(() => {
    if (!selectedMovie) return [];
    return recommender.recommendSimilar(selectedMovie.id, 12);
  }, [recommender, selectedMovie]);

  const selectedMovieTopTerms = useMemo(() => {
    if (!selectedMovie) return [];
    return recommender.getMovieTopTerms(selectedMovie.id, 10);
  }, [recommender, selectedMovie]);

  const personalizedOutput = useMemo(() => {
    const historyIds = Array.from(new Set([...shortlistIds, ...recentIds]));
    return recommender.recommendPersonalized({
      genres: selectedGenres,
      languages: selectedLanguages,
      moods: selectedMoods,
      freeText,
      historyIds,
      useHistoryBoost,
      topK: 12
    });
  }, [recommender, selectedGenres, selectedLanguages, selectedMoods, freeText, shortlistIds, recentIds, useHistoryBoost]);

  const toggleItem = (list, setList, value) => {
    setList((prev) => (prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]));
  };

  const activeTopTerms = mode === 'similar' ? selectedMovieTopTerms : personalizedOutput.queryTopTerms;
  const maxWeight = Math.max(0.01, ...(activeTopTerms.map((t) => t.weight)));

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>AI Recommendation Studio</h1>
          <p>
            Genuine client-side Content-Based Filtering powered by TF-IDF vectorization and Cosine Similarity over movie descriptions, genres, languages, and countries.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick=${() => setShowInspector((v) => !v)}
        >
          <${CpuIcon} size=${15} />
          ${showInspector ? 'Hide AI Math Inspector' : 'Show AI Math Inspector'}
        </button>
      </div>

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          className=${`tab-btn ${mode === 'similar' ? 'active' : ''}`}
          onClick=${() => setMode('similar')}
        >
          1. Similar to a Selected Title
        </button>
        <button
          type="button"
          className=${`tab-btn ${mode === 'personalized' ? 'active' : ''}`}
          onClick=${() => setMode('personalized')}
        >
          2. Personalized Taste Vector
        </button>
      </div>

      ${mode === 'similar'
        ? html`
            <div className="glass-panel">
              <label className="form-label" htmlFor="similar-title-select">
                Select a Movie or Drama to Compute Cosine Similarity Against All ${movies.length} Titles
              </label>

              <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
                <select
                  id="similar-title-select"
                  className="form-select"
                  style=${{ maxWidth: '420px' }}
                  value=${selectedMovie.id}
                  onChange=${(e) => setSelectedMovieId(e.target.value)}
                >
                  ${movies.map(
                    (m) => html`
                      <option key=${m.id} value=${m.id}>
                        ${m.title} (${m.language} • ${m.year})
                      </option>
                    `
                  )}
                </select>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${() => onOpenDetails(selectedMovie)}
                >
                  Open "${selectedMovie.title}" Details
                </button>
              </div>

              <div style=${{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <span style=${{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Quick picks:</span>
                ${['vikram-2022', 'parasite-2019', 'bad-genius-2017', 'interstellar-2014', 'spirited-away-2001', '12th-fail-2023'].map(
                  (qid) => {
                    const qm = movies.find((x) => x.id === qid);
                    if (!qm) return null;
                    return html`
                      <button
                        key=${qid}
                        type="button"
                        className=${`filter-chip ${selectedMovie.id === qid ? 'selected' : ''}`}
                        onClick=${() => setSelectedMovieId(qid)}
                      >
                        ${qm.title}
                      </button>
                    `;
                  }
                )}
              </div>
            </div>
          `
        : html`
            <div className="glass-panel">
              <div style=${{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <div>
                  <span className="form-label">Preferred Genres (Multi-Select)</span>
                  <div className="chip-group">
                    ${GENRES.map(
                      (g) => html`
                        <button
                          key=${g}
                          type="button"
                          className=${`filter-chip ${selectedGenres.includes(g) ? 'selected' : ''}`}
                          onClick=${() => toggleItem(selectedGenres, setSelectedGenres, g)}
                        >
                          ${g}
                        </button>
                      `
                    )}
                  </div>
                </div>

                <div>
                  <span className="form-label">Preferred Languages (Multi-Select)</span>
                  <div className="chip-group">
                    ${LANGUAGES.map(
                      (lang) => html`
                        <button
                          key=${lang}
                          type="button"
                          className=${`filter-chip ${selectedLanguages.includes(lang) ? 'selected' : ''}`}
                          onClick=${() => toggleItem(selectedLanguages, setSelectedLanguages, lang)}
                        >
                          ${lang}
                        </button>
                      `
                    )}
                  </div>
                </div>

                <div>
                  <span className="form-label">Target Moods (Multi-Select)</span>
                  <div className="chip-group">
                    ${MOODS.map(
                      (mood) => html`
                        <button
                          key=${mood.id}
                          type="button"
                          className=${`filter-chip ${selectedMoods.includes(mood.id) ? 'selected' : ''}`}
                          onClick=${() => toggleItem(selectedMoods, setSelectedMoods, mood.id)}
                        >
                          ${mood.emoji} ${mood.label}
                        </button>
                      `
                    )}
                  </div>
                </div>

                <div className="ai-grid-2">
                  <div>
                    <label className="form-label" htmlFor="ai-prompt-input">
                      Describe Themes or Plot Keywords (Optional)
                    </label>
                    <input
                      id="ai-prompt-input"
                      type="text"
                      className="form-control"
                      placeholder="e.g. time travel family secret, heist, soulful music, undercover cop..."
                      value=${freeText}
                      onInput=${(e) => setFreeText(e.target.value)}
                    />
                  </div>

                  <div style=${{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: '10px' }}>
                    <label style=${{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '0.88rem' }}>
                      <input
                        type="checkbox"
                        checked=${useHistoryBoost}
                        onChange=${(e) => setUseHistoryBoost(e.target.checked)}
                      />
                      <span>
                        Blend centroid vector from My Shortlist & Recently Viewed (${shortlistIds.length + recentIds.length} items)
                      </span>
                    </label>

                    <div style=${{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick=${() => {
                          setSelectedGenres([]);
                          setSelectedLanguages([]);
                          setSelectedMoods([]);
                          setFreeText('');
                        }}
                      >
                        Reset Query Filters
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `}

      <!-- AI Transparency & Math Inspector (College Mini-Project Showcase) -->
      ${showInspector
        ? html`
            <div className="glass-panel" style=${{ marginTop: '20px' }}>
              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                <h3 style=${{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.08rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <${CpuIcon} size=${17} />
                  Live TF-IDF & Cosine Similarity Inspector
                </h3>
                <div style=${{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="pill">N = ${corpusStats.totalDocuments} Docs</span>
                  <span className="pill pill-neutral">|V| = ${corpusStats.vocabularySize} Terms</span>
                  <span className="pill pill-emerald">Avg ${corpusStats.avgTermsPerDoc} Terms/Doc</span>
                </div>
              </div>

              <div className="ai-grid-2">
                <div>
                  <div style=${{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                    Top weighted terms in active ${mode === 'similar' ? `"${selectedMovie.title}"` : 'Personalized Query'} TF-IDF vector:
                  </div>
                  ${activeTopTerms.slice(0, 7).map(
                    (t) => html`
                      <div key=${t.rawKey} className="vector-bar-row">
                        <span className="vector-bar-label" title=${t.term}>${t.term}</span>
                        <div className="vector-bar-track">
                          <div
                            className="vector-bar-fill"
                            style=${{ width: `${Math.max(10, Math.round((t.weight / maxWeight) * 100))}%` }}
                          />
                        </div>
                        <span style=${{ fontSize: '0.75rem', color: 'var(--purple-400)', width: '48px', textAlign: 'right' }}>
                          ${t.weight.toFixed(3)}
                        </span>
                      </div>
                    `
                  )}
                </div>

                <div style=${{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6, background: 'rgba(6,6,14,0.6)', padding: '14px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)' }}>
                  <strong style=${{ color: 'var(--purple-400)' }}>Algorithm Pipeline:</strong>
                  <ol style=${{ margin: '8px 0 0', paddingLeft: '18px' }}>
                    <li>Tokenize & normalize movie descriptions, genres, languages, countries, moods, and cast (removing stopwords).</li>
                    <li>Compute sublinear Term Frequency <code>1 + log(tf)</code> and smooth Inverse Document Frequency <code>log((N+1)/(df+1)) + 1</code>.</li>
                    <li>L2-normalize every sparse vector and rank candidates by <code>cos(θ) = (A · B) / (‖A‖‖B‖)</code>.</li>
                  </ol>
                </div>
              </div>
            </div>
          `
        : null}

      <!-- Results Grid -->
      <section style=${{ marginTop: '26px' }}>
        <div className="section-header">
          <div className="section-title-group">
            <h2>
              <${SparklesIcon} size=${20} />
              ${mode === 'similar'
                ? `Closest Matches to "${selectedMovie.title}"`
                : 'Your Personalized AI Recommendations'}
            </h2>
            <p className="section-subtitle">
              Ranked strictly by Cosine Similarity score with top contributing shared TF-IDF keywords displayed on each card.
            </p>
          </div>
        </div>

        <div className="movies-grid">
          ${(mode === 'similar' ? similarResults : personalizedOutput.results).map(
            (rec) => html`
              <${MovieCard}
                key=${rec.movie.id}
                movie=${rec.movie}
                isShortlisted=${shortlistSet.has(rec.movie.id)}
                onToggleShortlist=${onToggleShortlist}
                onOpenDetails=${onOpenDetails}
                onFindSimilar=${(m) => {
                  setSelectedMovieId(m.id);
                  setMode('similar');
                }}
                matchPercent=${rec.matchPercent}
                sharedTerms=${rec.sharedTerms}
                effectiveRating=${getEffectiveRating(rec.movie)}
              />
            `
          )}
        </div>
      </section>
    </div>
  `;
}
