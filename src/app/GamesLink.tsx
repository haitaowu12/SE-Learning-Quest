import './gamesLink.css';

/** The catalogue is a hash route so changing games keeps the same deployment path. */
export function GamesLink() {
  return (
    <a className="quest-games-link" href="#games" aria-label="All games" title="All games">
      <svg
        aria-hidden="true"
        width="18"
        height="18"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
      >
        <rect x="1.5" y="1.5" width="6.5" height="6.5" rx="1.4" />
        <rect x="12" y="1.5" width="6.5" height="6.5" rx="1.4" />
        <rect x="1.5" y="12" width="6.5" height="6.5" rx="1.4" />
        <rect x="12" y="12" width="6.5" height="6.5" rx="1.4" />
      </svg>
      <span>All games</span>
    </a>
  );
}
