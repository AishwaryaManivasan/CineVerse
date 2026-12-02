import { html, useState, useMemo, useRef, useEffect } from '../utils/reactHelper.js';
import { AVATAR_PRESETS } from '../data/moviesDataset.js';
import { SearchIcon, MenuIcon, DiceIcon, SparklesIcon } from './Icons.js';

export function HeaderBar({
  movies,
  searchQuery,
  onSearchChange,
  onSelectMovie,
  onSelectActor,
  onOpenSurprise,
  onNavigate,
  onOpenMobileMenu,
  profile
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const quickResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { movies: [], actors: [] };

    const matchedMovies = movies
      .filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
          m.language.toLowerCase().includes(q) ||
          m.country.toLowerCase().includes(q) ||
          m.genres.some((g) => g.toLowerCase().includes(q)) ||
          m.cast.some((c) => c.toLowerCase().includes(q))
      )
      .slice(0, 5);

    const actorSet = new Set();
    movies.forEach((m) => {
      m.cast.forEach((actor) => {
        if (actor.toLowerCase().includes(q)) actorSet.add(actor);
      });
    });

    return {
      movies: matchedMovies,
      actors: Array.from(actorSet).slice(0, 3)
    };
  }, [movies, searchQuery]);

  const avatar = AVATAR_PRESETS.find((a) => a.id === profile.avatarId) || AVATAR_PRESETS[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setDropdownOpen(false);
      onNavigate('browse');
    }
  };

  return html`
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick=${onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <${MenuIcon} size=${20} />
        </button>

        <form className="search-box" ref=${boxRef} onSubmit=${handleSubmit}>
          <div className="search-input-wrap">
            <span style=${{ color: 'var(--purple-400)', display: 'flex' }}>
              <${SearchIcon} size=${17} />
            </span>
            <input
              type="text"
              className="search-input"
              placeholder="Search movies, dramas, actors, languages, or genres..."
              value=${searchQuery}
              onFocus=${() => setDropdownOpen(true)}
              onInput=${(e) => {
                onSearchChange(e.target.value);
                setDropdownOpen(true);
              }}
              aria-label="Search CineVerse catalog"
            />
            ${searchQuery
              ? html`
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick=${() => onSearchChange('')}
                    aria-label="Clear search"
                  >
                    ✕
                  </button>
                `
              : null}
          </div>

          ${dropdownOpen && searchQuery.trim()
            ? html`
                <div className="search-dropdown">
                  ${quickResults.movies.length === 0 && quickResults.actors.length === 0
                    ? html`
                        <div style=${{ padding: '14px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                          No direct title or actor match for "<strong>${searchQuery}</strong>". Press Enter to filter or try AI Recommender!
                        </div>
                      `
                    : null}

                  ${quickResults.movies.map(
                    (m) => html`
                      <button
                        key=${m.id}
                        type="button"
                        className="search-result-row"
                        onClick=${() => {
                          setDropdownOpen(false);
                          onSelectMovie(m);
                        }}
                      >
                        <div>
                          <div style=${{ fontWeight: 600, fontSize: '0.9rem' }}>${m.title}</div>
                          <div style=${{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            ${m.language} • ${m.country} • ${m.year} • ${m.genres.slice(0, 2).join(', ')}
                          </div>
                        </div>
                        <span className="pill pill-gold">★ ${m.rating}</span>
                      </button>
                    `
                  )}

                  ${quickResults.actors.map(
                    (actor) => html`
                      <button
                        key=${actor}
                        type="button"
                        className="search-result-row"
                        onClick=${() => {
                          setDropdownOpen(false);
                          onSelectActor(actor);
                        }}
                      >
                        <div>
                          <div style=${{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--purple-400)' }}>
                            Cast: ${actor}
                          </div>
                          <div style=${{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            View filmography & dramas
                          </div>
                        </div>
                        <span className="pill">Actor</span>
                      </button>
                    `
                  )}

                  <button
                    type="button"
                    className="search-result-row"
                    style=${{ borderTop: '1px solid var(--border-subtle)', marginTop: '4px', color: 'var(--purple-400)' }}
                    onClick=${() => {
                      setDropdownOpen(false);
                      onNavigate('browse');
                    }}
                  >
                    <span style=${{ fontWeight: 600, fontSize: '0.84rem' }}>
                      See all filtered results for "${searchQuery}" →
                    </span>
                  </button>
                </div>
              `
            : null}
        </form>
      </div>

      <div className="topbar-right">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick=${() => onNavigate('ai-recommender')}
          title="Open TF-IDF AI Recommender"
        >
          <${SparklesIcon} size=${15} />
          <span className="topbar-surprise-label">AI Match</span>
        </button>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick=${onOpenSurprise}
          title="Get an unexpected international pick"
        >
          <${DiceIcon} size=${15} />
          <span className="topbar-surprise-label">Surprise Me</span>
        </button>

        <button
          type="button"
          className="profile-chip"
          onClick=${() => onNavigate('profile')}
          title="Open User Profile & Preferences"
        >
          <span className="avatar-dot" style=${{ background: avatar.bg }}>${avatar.emoji}</span>
          <span className="profile-chip-name" style=${{ fontSize: '0.84rem', fontWeight: 600 }}>
            ${profile.name}
          </span>
        </button>
      </div>
    </header>
  `;
}
