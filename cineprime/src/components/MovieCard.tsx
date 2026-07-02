import React from 'react';
import './MovieCard.css';

export interface Movie {
    id: number;
    title: string;
    year: number;
    rating: number;
    imageUrl?: string | null;
    backdropUrl?: string | null;
    overview?: string | null;
    genre: string[];
    type: 'movie' | 'tv';
    tmdbId?: number;
    is_highlight?: boolean;
    is_weekly_pick?: boolean;
    is_upcoming?: boolean;
    isupcoming?: boolean;
    releaseDate?: string | null;
    release_date?: string | null;
    release_month?: string | null;
    releaseMonth?: string | null;
    anticipation_level?: 'low' | 'medium' | 'high';
    upcoming_season?: string | number | null;
    upcomingSeason?: string | number | null;
}

interface MovieCardProps {
    movie: Movie;
    onClick: (movie: Movie) => void;
    showReleaseDate?: boolean;
    showAnticipation?: boolean;
}

export const FALLBACK_POSTER = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" width="400" height="600">
  <defs>
    <radialGradient id="g" cx="50%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#ff4d4d" stop-opacity="0.9"/>
      <stop offset="60%" stop-color="#1a0b0b" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#0b0b10" stop-opacity="1"/>
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>
  <rect width="400" height="600" fill="#0b0b10"/>
  <rect x="30" y="30" width="340" height="540" rx="24" fill="url(#g)"/>
  <text x="50%" y="55%" text-anchor="middle" fill="#ff4d4d" font-family="Arial, Helvetica, sans-serif" font-size="220" font-weight="700" filter="url(#glow)">?</text>
</svg>
`)}`;

export const formatReleaseDate = (value?: string | null, monthValue?: string | null, fallbackYear?: number) => {
    if (value) {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
            return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
        }
    }

    if (monthValue) {
        const trimmed = monthValue.trim();
        if (trimmed) {
            const yymmMatch = trimmed.match(/^(\d{4})-(\d{1,2})$/);
            const mmMatch = trimmed.match(/^(\d{1,2})$/);

            let month: number | null = null;
            let displayYear: number | undefined = fallbackYear;

            if (yymmMatch) {
                displayYear = Number(yymmMatch[1]);
                month = Number(yymmMatch[2]);
            } else if (mmMatch) {
                month = Number(mmMatch[1]);
            }

            if (month && month >= 1 && month <= 12) {
                const date = new Date(displayYear ?? new Date().getFullYear(), month - 1, 1);
                return date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
            }
        }
    }

    return null;
};

export const MovieCard: React.FC<MovieCardProps> = ({ movie, onClick, showReleaseDate = false, showAnticipation = false }) => {
    const displayRating = Number.isFinite(movie.rating) ? movie.rating.toFixed(1) : '0.0';
    const posterSrc = movie.imageUrl || FALLBACK_POSTER;
    const releaseDateText = formatReleaseDate(
        movie.releaseDate || movie.release_date,
        movie.release_month || movie.releaseMonth,
        movie.year
    );
    const upcomingSeasonRaw = movie.upcoming_season ?? movie.upcomingSeason;
    const upcomingSeason = typeof upcomingSeasonRaw === 'number'
        ? upcomingSeasonRaw.toString()
        : (upcomingSeasonRaw || '').toString().trim() || null;
    const showUpcomingSeason = showReleaseDate && upcomingSeason && (movie.is_upcoming || movie.isupcoming) && movie.type === 'tv';

    const anticipation = showAnticipation
        ? (movie.anticipation_level as 'low' | 'medium' | 'high' | undefined) ?? 'medium'
        : null;

    return (
        <div className="movie-card" onClick={() => onClick(movie)}>
            <div className="card-image-container">
                <img
                    src={posterSrc}
                    alt={movie.title}
                    className="card-image"
                    onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== FALLBACK_POSTER) {
                            target.src = FALLBACK_POSTER;
                        }
                    }}
                />
                <div className="card-overlay">
                    <button className="play-btn">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="white" stroke="none">
                            <polygon points="5 3 19 12 5 21 5 3"></polygon>
                        </svg>
                    </button>
                </div>
                {showUpcomingSeason && (
                    <div className="card-season-badge">
                        <span className="badge-label">Season</span>
                        <span className="badge-value">{upcomingSeason}</span>
                    </div>
                )}
                <div className="card-rating">
                    <span className="rating-score">{displayRating}</span>
                </div>
            </div>
            <div className="card-content">
                <h3 className="card-title">{movie.title}</h3>
                <div className="card-meta">
                    <span className="card-year">{movie.year}</span>
                    <span className="card-dot">•</span>
                    <span className="card-genre">{movie.genre[0]}</span>
                </div>
                {showReleaseDate && (
                    <div className="release-date">
                        Release date: {releaseDateText || 'TBD'}
                    </div>
                )}
                {anticipation && (
                    <div className="anticipation-row">
                        <span className={`anticipation-pill anticipation-pill--${anticipation}`}>
                            Anticipation: {anticipation.charAt(0).toUpperCase() + anticipation.slice(1)}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
};
