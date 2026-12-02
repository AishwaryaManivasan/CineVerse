import { html, useState, useMemo } from '../utils/reactHelper.js';
import { GENRES, LANGUAGES } from '../data/moviesDataset.js';
import { MovieCard } from './MovieCard.js';
import { SearchIcon } from './Icons.js';

export function BrowseView({
  movies,
  searchQuery,
  onSearchChange,
  shortlistSet,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  getEffectiveRating
}) {
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [genreMatchMode, setGenreMatchMode] = useState('all'); // 'all' (AND) | 'any' (OR)
  const [selectedLanguage, setSelectedLanguage] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [sortBy, setSortBy] = useState('rating');

  const toggleGenre = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
  };

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = movies.filter((m) => {
      if (selectedLanguage !== 'All' && m.language !== selectedLanguage) return false;
      if (selectedType !== 'All' && m.type !== selectedType) return false;

      if (selectedGenres.length > 0) {
        const matches =
          genreMatchMode === 'all'
            ? selectedGenres.every((g) => m.genres.includes(g))
            : selectedGenres.some((g) => m.genres.includes(g));
        if (!matches) return false;
      }

      if (q) {
        const hay = [
          m.title,
          m.originalTitle || '',
          m.description,
          m.language,
          m.country,
          m.director,
          ...m.genres,
          ...m.cast
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'rating') {
      sorted.sort((a, b) => getEffectiveRating(b) - getEffectiveRating(a));
    } else if (sortBy === 'year') {
      sorted.sort((a, b) => b.year - a.year);
    } else if (sortBy === 'trending') {
      sorted.sort((a, b) => b.trendingScore - a.trendingScore);
    } else if (sortBy === 'title') {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    }
    return sorted;
  }, [movies, searchQuery, selectedGenres, genreMatchMode, selectedLanguage, selectedType, sortBy, getEffectiveRating]);

  const clearFilters = () => {
    onSearchChange('');
    setSelectedGenres([]);
    setSelectedLanguage('All');
    setSelectedType('All');
    setSortBy('rating');
  };

  return html`
    <div className="animate-in">
      <div className="page-hero-header">
        <div>
          <h1>Browse & Multi-Genre Filters</h1>
          <p>Search titles, descriptions, directors, and cast—or combine multiple genres and languages.</p>
        </div>
        <span className="pill">${filteredMovies.length} of ${movies.length} Titles</span>
      </div>

      <div className="glass-panel" style=${{ marginBottom: '26px' }}>
        <div style=${{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '18px' }}>
          <div>
            <label className="form-label" htmlFor="browse-search">Keyword or Actor Search</label>
            <div className="search-input-wrap" style=${{ borderRadius: 'var(--radius-md)', padding: '9px 12px' }}>
              <${SearchIcon} size=${16} />
              <input
                id="browse-search"
                type="text"
                className="search-input"
                placeholder="Title, actor, country, theme..."
                value=${searchQuery}
                onInput=${(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="form-label" htmlFor="browse-lang">Language</label>
            <select
              id="browse-lang"
              className="form-select"
              value=${selectedLanguage}
              onChange=${(e) => setSelectedLanguage(e.target.value)}
            >
              <option value="All">All Languages</option>
              ${LANGUAGES.map((l) => html`<option key=${l} value=${l}>${l}</option>`)}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="browse-type">Format</label>
            <select
              id="browse-type"
              className="form-select"
              value=${selectedType}
              onChange=${(e) => setSelectedType(e.target.value)}
            >
              <option value="All">Movies & Drama Series</option>
              <option value="Movie">Movies Only</option>
              <option value="Drama Series">Drama Series Only</option>
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="browse-sort">Sort By</label>
            <select
              id="browse-sort"
              className="form-select"
              value=${sortBy}
              onChange=${(e) => setSortBy(e.target.value)}
            >
              <option value="rating">Highest Rated</option>
              <option value="trending">Trending Score</option>
              <option value="year">Newest Release</option>
              <option value="title">Alphabetical (A–Z)</option>
            </select>
          </div>
        </div>

        <div style=${{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '10px' }}>
          <span className="form-label" style=${{ margin: 0 }}>
            Multi-Select Genres (${selectedGenres.length} selected)
          </span>

          <div style=${{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              className=${`filter-chip ${genreMatchMode === 'all' ? 'selected' : ''}`}
              onClick=${() => setGenreMatchMode('all')}
              title="Title must have ALL selected genres"
            >
              Match ALL
            </button>
            <button
              type="button"
              className=${`filter-chip ${genreMatchMode === 'any' ? 'selected' : ''}`}
              onClick=${() => setGenreMatchMode('any')}
              title="Title can have ANY selected genre"
            >
              Match ANY
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick=${clearFilters}>
              Clear All
            </button>
          </div>
        </div>

        <div className="chip-group">
          ${GENRES.map(
            (g) => html`
              <button
                key=${g}
                type="button"
                className=${`filter-chip ${selectedGenres.includes(g) ? 'selected' : ''}`}
                onClick=${() => toggleGenre(g)}
              >
                ${g}
              </button>
            `
          )}
        </div>
      </div>

      ${filteredMovies.length === 0
        ? html`
            <div className="empty-state">
              <h3 style=${{ margin: '0 0 8px', color: '#fff' }}>No matching titles found</h3>
              <p style=${{ margin: '0 0 16px' }}>
                Try switching genre mode to "Match ANY" or clearing a filter.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick=${clearFilters}>
                Reset All Filters
              </button>
            </div>
          `
        : html`
            <div className="movies-grid">
              ${filteredMovies.map(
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
          `}
    </div>
  `;
}
