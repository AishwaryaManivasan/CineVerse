import { html } from '../utils/reactHelper.js';

function renderMotif(motif, primary, accent) {
  switch (motif) {
    case 'orbit':
      return html`
        <g opacity="0.55">
          <circle cx="150" cy="175" r="78" fill="none" stroke=${accent} strokeWidth="1.4" strokeDasharray="5 5" />
          <ellipse cx="150" cy="175" rx="115" ry="38" transform="rotate(-24 150 175)" fill="none" stroke=${primary} strokeWidth="1.8" />
          <circle cx="150" cy="175" r="26" fill=${accent} opacity="0.28" />
          <circle cx="222" cy="135" r="6" fill="#ffffff" opacity="0.85" />
        </g>
      `;
    case 'prism':
      return html`
        <g opacity="0.55">
          <polygon points="150,78 232,232 68,232" fill="none" stroke=${accent} strokeWidth="2" />
          <polygon points="150,104 208,218 92,218" fill=${primary} opacity="0.22" />
          <line x1="30" y1="185" x2="132" y2="155" stroke="#ffffff" strokeWidth="1.5" opacity="0.65" />
          <line x1="172" y1="155" x2="275" y2="195" stroke=${accent} strokeWidth="2.4" opacity="0.85" />
        </g>
      `;
    case 'moon':
      return html`
        <g opacity="0.6">
          <circle cx="155" cy="155" r="64" fill=${accent} opacity="0.18" />
          <path d="M170 98 A58 58 0 1 0 205 198 A46 46 0 1 1 170 98 Z" fill=${accent} opacity="0.65" />
          <circle cx="88" cy="112" r="2.2" fill="#fff" />
          <circle cx="220" cy="96" r="1.8" fill="#fff" />
          <circle cx="105" cy="212" r="1.6" fill="#fff" />
        </g>
      `;
    case 'lantern':
      return html`
        <g opacity="0.62">
          <circle cx="150" cy="165" r="76" fill=${accent} opacity="0.16" />
          <rect x="118" y="114" width="64" height="92" rx="28" fill="none" stroke=${accent} strokeWidth="2" />
          <line x1="150" y1="70" x2="150" y2="114" stroke="#ffffff" strokeWidth="1.5" opacity="0.6" />
          <ellipse cx="150" cy="160" rx="22" ry="32" fill=${accent} opacity="0.28" />
        </g>
      `;
    case 'mask':
      return html`
        <g opacity="0.58">
          <path d="M88 122 Q150 88 212 122 L202 204 Q150 245 98 204 Z" fill=${primary} opacity="0.24" stroke=${accent} strokeWidth="1.8" />
          <path d="M114 152 Q128 144 140 154" stroke="#fff" strokeWidth="2.5" fill="none" />
          <path d="M160 154 Q172 144 186 152" stroke="#fff" strokeWidth="2.5" fill="none" />
          <path d="M126 192 Q150 206 174 192" stroke=${accent} strokeWidth="2.2" fill="none" />
        </g>
      `;
    case 'wings':
      return html`
        <g opacity="0.55">
          <path d="M150 185 C120 140 70 115 44 135 C72 162 104 176 150 185 Z" fill=${accent} opacity="0.32" />
          <path d="M150 185 C180 140 230 115 256 135 C228 162 196 176 150 185 Z" fill=${primary} opacity="0.4" />
          <line x1="150" y1="95" x2="150" y2="232" stroke="#fff" strokeWidth="1.2" opacity="0.5" />
        </g>
      `;
    case 'waves':
      return html`
        <g opacity="0.58" fill="none">
          <path d="M24 155 Q85 115 150 155 T276 155" stroke=${accent} strokeWidth="2.2" />
          <path d="M24 178 Q85 138 150 178 T276 178" stroke=${primary} strokeWidth="2" />
          <path d="M24 201 Q85 161 150 201 T276 201" stroke="#ffffff" strokeWidth="1.2" opacity="0.55" />
        </g>
      `;
    case 'horizon':
      return html`
        <g opacity="0.6">
          <circle cx="150" cy="178" r="48" fill=${accent} opacity="0.32" />
          <line x1="28" y1="196" x2="272" y2="196" stroke="#fff" strokeWidth="1.5" opacity="0.65" />
          <line x1="56" y1="212" x2="244" y2="212" stroke=${accent} strokeWidth="1.6" opacity="0.5" />
          <line x1="88" y1="228" x2="212" y2="228" stroke=${primary} strokeWidth="1.4" opacity="0.5" />
        </g>
      `;
    default: // 'spark'
      return html`
        <g opacity="0.62">
          <path d="M150 86 L164 148 L226 162 L164 176 L150 238 L136 176 L74 162 L136 148 Z" fill=${accent} opacity="0.3" stroke=${accent} strokeWidth="1.5" />
          <circle cx="150" cy="162" r="14" fill="#ffffff" opacity="0.5" />
        </g>
      `;
  }
}

export function PosterArt({ movie, compact = false }) {
  const [darkBg, midViolet, accent] = movie.palette || ['#140824', '#7c3aed', '#c084fc'];
  const gradId = `pg-${movie.id}`;
  const glowId = `glow-${movie.id}`;

  return html`
    <div
      className="poster-svg-root"
      style=${{
        background: `radial-gradient(circle at 50% 28%, ${midViolet}55, transparent 64%), linear-gradient(165deg, ${darkBg} 0%, #07060d 100%)`
      }}
    >
      <svg
        viewBox="0 0 300 450"
        preserveAspectRatio="xMidYMid slice"
        style=${{ width: '100%', height: '100%', display: 'block' }}
        aria-label=${`${movie.title} poster artwork`}
      >
        <defs>
          <linearGradient id=${gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor=${darkBg} />
            <stop offset="55%" stopColor=${midViolet} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#06050b" />
          </linearGradient>
          <radialGradient id=${glowId} cx="50%" cy="38%" r="52%">
            <stop offset="0%" stopColor=${accent} stopOpacity="0.42" />
            <stop offset="100%" stopColor=${darkBg} stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="300" height="450" fill=${`url(#${gradId})`} />
        <rect width="300" height="450" fill=${`url(#${glowId})`} />

        <!-- Subtle cinematic framing lines -->
        <rect
          x="14"
          y="14"
          width="272"
          height="422"
          rx="14"
          fill="none"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />

        <!-- Symbolic artwork motif -->
        ${renderMotif(movie.motif, midViolet, accent)}

        <!-- Bottom atmospheric vignette for legible poster title -->
        <rect x="0" y="250" width="300" height="200" fill="url(#fadeDown)" opacity="0.01" />
      </svg>

      <div
        style=${{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(5,5,10,0.22) 0%, transparent 38%, rgba(5,5,11,0.94) 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: compact ? '12px' : '16px',
          pointerEvents: 'none'
        }}
      >
        <div style=${{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '32px' }}>
          <span
            style=${{
              fontSize: '0.64rem',
              fontWeight: 700,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: '#e9d5ff',
              background: 'rgba(10, 8, 22, 0.72)',
              border: '1px solid rgba(192,132,252,0.32)',
              padding: '2px 7px',
              borderRadius: '999px'
            }}
          >
            ${movie.language}
          </span>
          <span
            style=${{
              fontSize: '0.64rem',
              fontWeight: 600,
              color: 'rgba(255,255,255,0.75)',
              background: 'rgba(10, 8, 22, 0.72)',
              padding: '2px 7px',
              borderRadius: '999px'
            }}
          >
            ${movie.type === 'Drama Series' ? 'SERIES' : 'FILM'}
          </span>
        </div>

        <div>
          ${movie.originalTitle && movie.originalTitle !== movie.title
            ? html`
                <div
                  style=${{
                    fontSize: compact ? '0.72rem' : '0.8rem',
                    color: accent,
                    fontWeight: 600,
                    marginBottom: '4px',
                    textShadow: '0 2px 10px rgba(0,0,0,0.9)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}
                >
                  ${movie.originalTitle}
                </div>
              `
            : null}
          <div
            style=${{
              fontFamily: 'var(--font-display)',
              fontSize: compact ? '1.05rem' : '1.22rem',
              fontWeight: 800,
              lineHeight: 1.12,
              color: '#ffffff',
              textShadow: '0 3px 14px rgba(0,0,0,0.95)',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden'
            }}
          >
            ${movie.title}
          </div>
          <div
            style=${{
              marginTop: '6px',
              fontSize: '0.7rem',
              color: 'rgba(226, 232, 240, 0.76)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <span style=${{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
              ${movie.director}
            </span>
            <span>${movie.year}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}
