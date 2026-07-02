import React, { useEffect } from 'react';
import type { Movie } from './MovieCard';
import { FALLBACK_POSTER, formatReleaseDate } from './MovieCard';
import './MovieDetailsModal.css';

interface MovieDetailsModalProps {
    movie: Movie;
    onClose: () => void;
    onWatch: () => void;
}

export const MovieDetailsModal: React.FC<MovieDetailsModalProps> = ({ movie, onClose, onWatch }) => {
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        document.body.style.overflow = 'hidden';

        return () => {
            window.removeEventListener('keydown', handleEsc);
            document.body.style.overflow = 'unset';
        };
    }, [onClose]);

    const displayRating = Number.isFinite(movie.rating) ? movie.rating.toFixed(1) : '0.0';
    const releaseDate = formatReleaseDate(
        movie.releaseDate || movie.release_date,
        movie.release_month || movie.releaseMonth,
        movie.year
    );
    const overview = movie.overview?.trim() || 'We could not find a description for this title yet.';
    const headerImage = movie.backdropUrl || movie.imageUrl || FALLBACK_POSTER;
    const posterSrc = movie.imageUrl || FALLBACK_POSTER;
    const isUpcoming = movie.is_upcoming || movie.isupcoming;
    const typeLabel = movie.type === 'movie' ? 'Movie' : 'TV Show';
    const rawSeason = movie.upcoming_season ?? movie.upcomingSeason;
    const upcomingSeason = movie.type === 'tv' && isUpcoming
        ? (typeof rawSeason === 'number' ? rawSeason.toString() : (rawSeason || '').toString().trim() || null)
        : null;

    return (
        <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${movie.title} details`}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-visual" style={{ backgroundImage: `url(${headerImage})` }} />
                <div className="modal-visual__scrim" />

                <button className="close-btn" onClick={onClose} aria-label="Close details">
                    &times;
                </button>

                <div className="modal-body">
                    <div className="modal-layout">
                        <div className="modal-poster">
                            <img
                                src={posterSrc}
                                alt={movie.title}
                                onError={(e) => {
                                    const target = e.currentTarget;
                                    if (target.src !== FALLBACK_POSTER) {
                                        target.src = FALLBACK_POSTER;
                                    }
                                }}
                            />
                        </div>

                        <div className="modal-info">
                            <div className="modal-chips">
                                <span className="chip">{typeLabel}</span>
                                <span className="chip chip-ghost">{movie.year}</span>
                                {isUpcoming && <span className="chip chip-outline">Upcoming</span>}
                            </div>

                            <h2 className="modal-title">{movie.title}</h2>

                            <div className="modal-meta">
                                <span className="meta-item">
                                    <span className="meta-label">Rating</span>
                                    <span className="meta-value">{displayRating}</span>
                                </span>
                                {releaseDate && (
                                    <span className="meta-item">
                                        <span className="meta-label">Release</span>
                                        <span className="meta-value">{releaseDate}</span>
                                    </span>
                                )}
                                {upcomingSeason && (
                                    <span className="meta-item">
                                        <span className="meta-label">Upcoming season</span>
                                        <span className="meta-value">Season {upcomingSeason}</span>
                                    </span>
                                )}
                                <span className="meta-item">
                                    <span className="meta-label">Genres</span>
                                    <span className="meta-value">{movie.genre.join(', ')}</span>
                                </span>
                            </div>

                            <p className="modal-description">{overview}</p>

                            <div className="modal-actions">
                                <button className="btn btn-primary" onClick={onWatch}>Watch now</button>
                                <button className="btn btn-secondary" onClick={onClose}>Close</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
