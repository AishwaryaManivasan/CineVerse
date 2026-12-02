import { html, useMemo } from '../utils/reactHelper.js';
import { MOODS } from '../data/moviesDataset.js';
import { FeaturedCarousel } from './FeaturedCarousel.js';
import { CarouselRow } from './CarouselRow.js';
import {
  SparklesIcon,
  DiceIcon,
  FlameIcon,
  GemIcon,
  GlobeIcon,
  SearchIcon
} from './Icons.js';

export function HomeView({
  movies,
  recommender,
  profile,
  shortlistIds,
  shortlistSet,
  recentIds,
  searchQuery,
  onSearchChange,
  onToggleShortlist,
  onOpenDetails,
  onFindSimilar,
  onNavigate,
  onSelectMood,
  onOpenCollection,
  onOpenSurprise,
  getEffectiveRating
}) {
  const featuredMovies = useMemo(() => movies.filter((m) => m.featured), [movies]);

  const trendingMovies = useMemo(
    () => [...movies].filter((m) => m.trending).sort((a, b) => b.trendingScore - a.trendingScore),
    [movies]
  );

  const personalizedRecs = useMemo(() => {
    const historyIds = Array.from(new Set([...shortlistIds, ...recentIds]));
    return recommender.recommendPersonalized({
      genres: profile.preferredGenres,
      languages: profile.preferredLanguages,
      moods: profile.preferredMoods,
      historyIds,
      useHistoryBoost: profile.useHistoryBoost,
      topK: 10
    }).results;
  }, [recommender, profile, shortlistIds, recentIds]);

  const thaiTitles = useMemo(() => movies.filter((m) => m.region === 'thai'), [movies]);
  const tamilTitles = useMemo(() => movies.filter((m) => m.region === 'tamil'), [movies]);
  const koreanTitles = useMemo(() => movies.filter((m) => m.region === 'korean'), [movies]);
  const hollywoodIntlTitles = useMemo(
    () => movies.filter((m) => m.region === 'hollywood' || m.region === 'international'),
    [movies]
  );
  const hiddenGems = useMemo(() => movies.filter((m) => m.hiddenGem), [movies]);
  const corpusStats = useMemo(() => recommender.getCorpusStats(), [recommender]);

  return html`
    <div className="animate-in">
      <!-- Welcome Banner -->
      <section className="welcome-banner">
        <div>
          <div className="welcome-eyebrow">
            <${SparklesIcon} size=${14} />
            <span>CineVerse • Discover Beyond Borders.</span>
          </div>
          <h1 className="welcome-title">
            Welcome back, ${profile.name}
          </h1>
          <p className="welcome-sub">
            Explore critically acclaimed Tamil, Hindi, Korean, Thai, Japanese, Hollywood, and global cinema powered by a live client-side TF-IDF & Cosine Similarity recommendation engine.
          </p>
          <div className="welcome-metrics">
            <span className="pill">${corpusStats.totalDocuments} Global Titles</span>
            <span className="pill pill-neutral">${corpusStats.vocabularySize} Indexed TF-IDF Terms</span>
            <span className="pill pill-emerald">${shortlistIds.length} Shortlisted</span>
          </div>
        </div>

        <div className="welcome-actions">
          <button type="button" className="btn btn-primary" onClick=${() => onNavigate('ai-recommender')}>
            <${SparklesIcon} size=${16} />
            Launch AI Recommender
          </button>
          <button type="button" className="btn btn-secondary" onClick=${onOpenSurprise}>
            <${DiceIcon} size=${16} />
            Surprise Me
          </button>
        </div>
      </section>

      <!-- Featured Movie & Drama Carousel -->
      <${FeaturedCarousel}
        featuredMovies=${featuredMovies}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
      />

      <!-- Quick Homepage Search & Discovery Strip -->
      <section className="glass-panel" style=${{ marginBottom: '32px', padding: '18px 22px' }}>
        <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style=${{ flex: '1 1 320px', display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(6,6,14,0.8)', border: '1px solid var(--border-purple)', borderRadius: '999px', padding: '9px 16px' }}>
            <span style=${{ color: 'var(--purple-400)', display: 'flex' }}>
              <${SearchIcon} size=${17} />
            </span>
            <input
              type="text"
              className="search-input"
              placeholder="Jump right in: search title, actor (e.g. Vijay Sethupathi, Gong Yoo), language, or theme..."
              value=${searchQuery}
              onInput=${(e) => onSearchChange(e.target.value)}
              onKeyDown=${(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) onNavigate('browse');
              }}
            />
            <button type="button" className="btn btn-primary btn-sm" onClick=${() => onNavigate('browse')}>
              Explore All
            </button>
          </div>

          <div style=${{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button type="button" className="filter-chip" onClick=${() => onNavigate('actors')}>
              Actor Search
            </button>
            <button type="button" className="filter-chip" onClick=${() => onNavigate('browse')}>
              Multi-Genre Filters
            </button>
          </div>
        </div>
      </section>

      <!-- Trending This Week -->
      <${CarouselRow}
        title="Trending This Week"
        subtitle="Most-talked-about films and series lighting up CineVerse right now."
        icon=${html`<${FlameIcon} size=${20} />`}
        items=${trendingMovies}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onNavigate('trending')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- Recommended For You (TF-IDF Personalized) -->
      <${CarouselRow}
        title="Recommended For You"
        subtitle=${`Personalized via TF-IDF Cosine Similarity (${profile.preferredLanguages.slice(0, 3).join(', ') || 'Global'} • ${profile.preferredGenres.slice(0, 3).join(', ') || 'All Genres'})`}
        icon=${html`<${SparklesIcon} size=${20} />`}
        items=${personalizedRecs}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onNavigate('ai-recommender')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- Explore By Mood -->
      <section style=${{ marginBottom: '36px' }}>
        <div className="section-header">
          <div className="section-title-group">
            <h2>Explore By Mood</h2>
            <p className="section-subtitle">Pick a vibe and let our content-based AI match cinema to how you feel tonight.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick=${() => onNavigate('moods')}>
            Open Mood Studio →
          </button>
        </div>

        <div className="moods-grid">
          ${MOODS.map(
            (mood) => html`
              <button
                key=${mood.id}
                type="button"
                className="mood-card"
                onClick=${() => onSelectMood(mood.id)}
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
      </section>

      <!-- Thai Drama Corner -->
      <${CarouselRow}
        title="Thai Drama Corner"
        subtitle="Critically acclaimed Thai dramas, campus mysteries, and heartfelt Bangkok cinema."
        items=${thaiTitles}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onOpenCollection('thai')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- Tamil Cinema Hub -->
      <${CarouselRow}
        title="Tamil Cinema Hub"
        subtitle="High-octane thrillers, soulful nostalgia, and bold Kollywood storytelling."
        items=${tamilTitles}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onOpenCollection('tamil')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- K-Drama Corner -->
      <${CarouselRow}
        title="K-Drama Corner"
        subtitle="Beloved Korean drama series and Oscar-winning Korean cinema."
        items=${koreanTitles}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onOpenCollection('korean')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- Hollywood and International Cinema -->
      <${CarouselRow}
        title="Hollywood & International Cinema"
        subtitle="Mind-bending Hollywood epics alongside German, Spanish, French, Iranian, and Brazilian greats."
        icon=${html`<${GlobeIcon} size=${20} />`}
        items=${hollywoodIntlTitles}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onOpenCollection('hollywood')}
        getEffectiveRating=${getEffectiveRating}
      />

      <!-- Hidden Gems -->
      <${CarouselRow}
        title="Hidden Gems"
        subtitle="Underrated international treasures waiting to become your next all-time favorite."
        icon=${html`<${GemIcon} size=${20} />`}
        items=${hiddenGems}
        shortlistSet=${shortlistSet}
        onToggleShortlist=${onToggleShortlist}
        onOpenDetails=${onOpenDetails}
        onFindSimilar=${onFindSimilar}
        onSeeAll=${() => onNavigate('hidden-gems')}
        getEffectiveRating=${getEffectiveRating}
      />
    </div>
  `;
}
