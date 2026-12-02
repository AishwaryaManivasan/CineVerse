import { html, useState, useMemo, useEffect } from '../utils/reactHelper.js';
import { MovieCard } from './MovieCard.js';
import { SearchIcon, UsersIcon } from './Icons.js';

export function ActorsView({
  movies,
  initialActorQuery = '',
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const [actorQuery, setActorQuery] = useState(initialActorQuery);
  const [selectedActor, setSelectedActor] = useState(initialActorQuery || '');

  useEffect(() => {
    if (initialActorQuery) {
      setActorQuery(initialActorQuery);
      setSelectedActor(initialActorQuery);
    }
  }, [initialActorQuery]);

  // Build deduplicated actor index across all movies & dramas
  const actorsIndex = useMemo(() => {
    const map = new Map();
    movies.forEach((m) => {
      m.cast.forEach((actor) => {
        if (!map.has(actor)) {
          map.set(actor, { name: actor, titles: [], languages: new Set() });
        }
        const entry = map.get(actor);
        entry.titles.push(m);
        entry.languages.add(m.language);
      });
    });
    return Array.from(map.values()).sort(
      (a, b) => b.titles.length - a.titles.length || a.name.localeCompare(b.name)
    );
  }, [movies]);

  const filteredActors = useMemo(() => {
    const q = actorQuery.trim().toLowerCase();
    if (!q) return actorsIndex;
    return actorsIndex.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        Array.from(a.languages).some((l) => l.toLowerCase().includes(q))
    );
  }, [actorsIndex, actorQuery]);

  const activeActorObj = useMemo(() => {
    if (!selectedActor) return null;
    return actorsIndex.find((a) => a.name.toLowerCase() === selectedActor.toLowerCase()) || null;
  }, [actorsIndex, selectedActor]);

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>Actors & Actresses Directory</h1>
          <p>Search international stars across Tamil, Hindi, Korean, Thai, Japanese, and Hollywood cinema.</p>
        </div>
        <span className="pill">
          <${UsersIcon} size=${14} /> ${actorsIndex.length} Cast Members Indexed
        </span>
      </div>

      <div className="glass-panel" style=${{ marginBottom: '24px' }}>
        <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
          <div className="search-input-wrap" style=${{ flex: '1 1 300px' }}>
            <${SearchIcon} size=${16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search actor or actress (e.g. Vijay Sethupathi, Gong Yoo, Baifern, Leonardo DiCaprio)..."
              value=${actorQuery}
              onInput=${(e) => {
                setActorQuery(e.target.value);
                if (!e.target.value) setSelectedActor('');
              }}
            />
          </div>

          ${selectedActor
            ? html`
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick=${() => {
                    setActorQuery('');
                    setSelectedActor('');
                  }}
                >
                  Show All Cast
                </button>
              `
            : null}
        </div>

        <div style=${{ marginTop: '14px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span style=${{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Spotlight stars:</span>
          ${['Vijay Sethupathi', 'Kamal Haasan', 'Ayushmann Khurrana', 'Song Kang-ho', 'Gong Yoo', 'Putthipong Assaratanakul', 'Sakura Ando', 'Cillian Murphy'].map(
            (star) => html`
              <button
                key=${star}
                type="button"
                className=${`filter-chip ${selectedActor === star ? 'selected' : ''}`}
                onClick=${() => {
                  setActorQuery(star);
                  setSelectedActor(star);
                }}
              >
                ${star}
              </button>
            `
          )}
        </div>
      </div>

      ${activeActorObj
        ? html`
            <div className="glass-panel" style=${{ marginBottom: '28px' }}>
              <div className="section-header" style=${{ marginBottom: '16px' }}>
                <div className="section-title-group">
                  <h2>Filmography: ${activeActorObj.name}</h2>
                  <p className="section-subtitle">
                    Appears in ${activeActorObj.titles.length} CineVerse title${activeActorObj.titles.length > 1 ? 's' : ''} (${Array.from(activeActorObj.languages).join(', ')})
                  </p>
                </div>
              </div>
              <div className="movies-grid">
                ${activeActorObj.titles.map(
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
          `
        : null}

      <div style=${{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
        ${filteredActors.slice(0, 48).map(
          (actor) => html`
            <div
              key=${actor.name}
              className="actor-card"
              style=${{ cursor: 'pointer' }}
              onClick=${() => {
                setActorQuery(actor.name);
                setSelectedActor(actor.name);
              }}
              role="button"
              tabIndex="0"
            >
              <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <strong style=${{ fontSize: '0.98rem' }}>${actor.name}</strong>
                <span className="pill">${actor.titles.length} title${actor.titles.length > 1 ? 's' : ''}</span>
              </div>
              <div style=${{ fontSize: '0.8rem', color: 'var(--purple-400)' }}>
                ${Array.from(actor.languages).join(' • ')}
              </div>
              <div style=${{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Known for: ${actor.titles.map((t) => t.title).join(', ')}
              </div>
            </div>
          `
        )}
      </div>

      ${filteredActors.length === 0
        ? html`
            <div className="empty-state" style=${{ marginTop: '18px' }}>
              No actors or actresses matched "<strong>${actorQuery}</strong>".
            </div>
          `
        : null}
    </div>
  `;
}
