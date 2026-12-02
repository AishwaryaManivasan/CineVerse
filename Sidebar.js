import { html } from '../utils/reactHelper.js';
import {
  FilmIcon,
  HomeIcon,
  SparklesIcon,
  CompassIcon,
  SlidersIcon,
  UsersIcon,
  GlobeIcon,
  FlameIcon,
  GemIcon,
  DiceIcon,
  BookmarkIcon,
  ClockIcon,
  UserIcon,
  CpuIcon
} from './Icons.js';

export function Sidebar({
  activeView,
  onNavigate,
  shortlistCount,
  recentCount,
  corpusStats,
  mobileOpen,
  onCloseMobile
}) {
  const discoverItems = [
    { id: 'home', label: 'Home', icon: html`<${HomeIcon} size=${17} />` },
    { id: 'ai-recommender', label: 'AI Recommender', icon: html`<${SparklesIcon} size=${17} />`, badge: 'TF-IDF' },
    { id: 'moods', label: 'Explore By Mood', icon: html`<${CompassIcon} size=${17} />` },
    { id: 'browse', label: 'Browse & Filters', icon: html`<${SlidersIcon} size=${17} />` },
    { id: 'actors', label: 'Actors & Cast', icon: html`<${UsersIcon} size=${17} />` },
    { id: 'collections', label: 'Global Collections', icon: html`<${GlobeIcon} size=${17} />` },
    { id: 'trending', label: 'Trending This Week', icon: html`<${FlameIcon} size=${17} />` },
    { id: 'hidden-gems', label: 'Hidden Gems', icon: html`<${GemIcon} size=${17} />` },
    { id: 'surprise', label: 'Surprise Me', icon: html`<${DiceIcon} size=${17} />` }
  ];

  const libraryItems = [
    { id: 'shortlist', label: 'My Shortlist', icon: html`<${BookmarkIcon} size=${17} />`, badge: shortlistCount },
    { id: 'recent', label: 'Recently Viewed', icon: html`<${ClockIcon} size=${17} />`, badge: recentCount },
    { id: 'profile', label: 'User Profile', icon: html`<${UserIcon} size=${17} />` }
  ];

  const handleNav = (id) => {
    onNavigate(id);
    onCloseMobile();
  };

  return html`
    <div
      className=${`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
      onClick=${onCloseMobile}
      aria-hidden="true"
    />
    <aside className=${`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary Sidebar Navigation">
      <div
        className="sidebar-brand"
        style=${{ cursor: 'pointer' }}
        onClick=${() => handleNav('home')}
        role="button"
        tabIndex="0"
      >
        <div className="brand-mark">
          <${FilmIcon} size=${20} />
        </div>
        <div>
          <div className="brand-title">CineVerse</div>
          <div className="brand-tagline">Discover Beyond Borders.</div>
        </div>
      </div>

      <div className="nav-section-label">Discover</div>
      <nav className="nav-list">
        ${discoverItems.map(
          (item) => html`
            <button
              key=${item.id}
              type="button"
              className=${`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick=${() => handleNav(item.id)}
            >
              <span className="nav-item-left">
                ${item.icon}
                <span>${item.label}</span>
              </span>
              ${item.badge !== undefined && item.badge !== null
                ? html`<span className="nav-badge">${item.badge}</span>`
                : null}
            </button>
          `
        )}
      </nav>

      <div className="nav-section-label">Your Library</div>
      <nav className="nav-list">
        ${libraryItems.map(
          (item) => html`
            <button
              key=${item.id}
              type="button"
              className=${`nav-item ${activeView === item.id ? 'active' : ''}`}
              onClick=${() => handleNav(item.id)}
            >
              <span className="nav-item-left">
                ${item.icon}
                <span>${item.label}</span>
              </span>
              ${item.badge > 0 ? html`<span className="nav-badge">${item.badge}</span>` : null}
            </button>
          `
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="ai-status-card">
          <div className="ai-status-title">
            <${CpuIcon} size=${15} />
            <span>Content-Based AI Active</span>
          </div>
          <div>
            ${corpusStats.totalDocuments} titles indexed • ${corpusStats.vocabularySize} TF-IDF terms • Cosine Similarity
          </div>
        </div>
      </div>
    </aside>
  `;
}
