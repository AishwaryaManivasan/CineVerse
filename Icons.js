import { html } from '../utils/reactHelper.js';

function SvgIcon({ size = 18, children, className = '', strokeWidth = 2 }) {
  return html`
    <svg
      width=${size}
      height=${size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth=${strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className=${className}
      aria-hidden="true"
    >
      ${children}
    </svg>
  `;
}

export const FilmIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" />
    <line x1="7" y1="2" x2="7" y2="22" />
    <line x1="17" y1="2" x2="17" y2="22" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <line x1="2" y1="7" x2="7" y2="7" />
    <line x1="2" y1="17" x2="7" y2="17" />
    <line x1="17" y1="17" x2="22" y2="17" />
    <line x1="17" y1="7" x2="22" y2="7" />
  <//>
`;

export const HomeIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  <//>
`;

export const SparklesIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    <path d="M19 3v4" />
    <path d="M21 5h-4" />
    <path d="M5 17v4" />
    <path d="M7 19H3" />
  <//>
`;

export const SearchIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  <//>
`;

export const CompassIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <circle cx="12" cy="12" r="10" />
    <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
  <//>
`;

export const FlameIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
  <//>
`;

export const GemIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <polygon points="6 3 18 3 22 9 12 22 2 9 6 3" />
    <line x1="2" y1="9" x2="22" y2="9" />
    <line x1="12" y1="22" x2="8" y2="9" />
    <line x1="12" y1="22" x2="16" y2="9" />
  <//>
`;

export const UsersIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  <//>
`;

export const GlobeIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  <//>
`;

export const BookmarkIcon = ({ size = 18, filled = false }) => html`
  <svg
    width=${size}
    height=${size}
    viewBox="0 0 24 24"
    fill=${filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
  </svg>
`;

export const ClockIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  <//>
`;

export const UserIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  <//>
`;

export const DiceIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <circle cx="8.5" cy="8.5" r="1" fill="currentColor" />
    <circle cx="15.5" cy="8.5" r="1" fill="currentColor" />
    <circle cx="8.5" cy="15.5" r="1" fill="currentColor" />
    <circle cx="15.5" cy="15.5" r="1" fill="currentColor" />
    <circle cx="12" cy="12" r="1" fill="currentColor" />
  <//>
`;

export const PlayIcon = ({ size = 18 }) => html`
  <svg width=${size} height=${size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <polygon points="6 4 20 12 6 20 6 4" />
  </svg>
`;

export const StarIcon = ({ size = 14, filled = true }) => html`
  <svg
    width=${size}
    height=${size}
    viewBox="0 0 24 24"
    fill=${filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth="2"
    aria-hidden="true"
  >
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
`;

export const ChevronLeftIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <polyline points="15 18 9 12 15 6" />
  <//>
`;

export const ChevronRightIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <polyline points="9 18 15 12 9 6" />
  <//>
`;

export const MenuIcon = ({ size = 20 }) => html`
  <${SvgIcon} size=${size}>
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="18" x2="21" y2="18" />
  <//>
`;

export const CloseIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  <//>
`;

export const SlidersIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  <//>
`;

export const CpuIcon = ({ size = 18 }) => html`
  <${SvgIcon} size=${size}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <line x1="9" y1="1" x2="9" y2="4" />
    <line x1="15" y1="1" x2="15" y2="4" />
    <line x1="9" y1="20" x2="9" y2="23" />
    <line x1="15" y1="20" x2="15" y2="23" />
    <line x1="20" y1="9" x2="23" y2="9" />
    <line x1="20" y1="14" x2="23" y2="14" />
    <line x1="1" y1="9" x2="4" y2="9" />
    <line x1="1" y1="14" x2="4" y2="14" />
  <//>
`;
