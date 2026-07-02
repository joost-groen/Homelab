import React from 'react';
import { Hero } from '../components/Hero';
import { MovieCard, formatReleaseDate, FALLBACK_POSTER } from '../components/MovieCard';
import { MovieDetailsModal } from '../components/MovieDetailsModal';
import { useMovies } from '../context/MovieContext';
import { useNavigate } from 'react-router-dom';

export const Home: React.FC = () => {
    const { movies } = useMovies();
    const navigate = useNavigate();
    const [selectedMovie, setSelectedMovie] = React.useState<typeof movies[number] | null>(null);



    const parseReleaseDate = (movie: typeof movies[number]) => {
        const rawDate = movie.releaseDate || movie.release_date;
        const rawMonth = movie.release_month || (movie as any).releaseMonth;
        if (rawDate) {
            const timestamp = Date.parse(rawDate);
            if (Number.isFinite(timestamp)) return timestamp;
        }
        if (rawMonth) {
            const trimmed = rawMonth.trim();
            const yymm = trimmed.match(/^(\d{4})-(\d{1,2})$/);
            const mmOnly = trimmed.match(/^(\d{1,2})$/);
            if (yymm) {
                const y = Number(yymm[1]);
                const m = Number(yymm[2]);
                if (y && m >= 1 && m <= 12) {
                    return Date.parse(`${y}-${String(m).padStart(2, '0')}-01`);
                }
            } else if (mmOnly) {
                const m = Number(mmOnly[1]);
                if (m >= 1 && m <= 12) {
                    const y = movie.year ?? new Date().getFullYear();
                    return Date.parse(`${y}-${String(m).padStart(2, '0')}-01`);
                }
            }
        }
        return null;
    };

    const upcomingMovies = movies.filter(m => (m.is_upcoming || m.isupcoming) && m.type === 'movie');
    const sortedUpcoming = [...upcomingMovies].sort((a, b) => {
        const dateA = parseReleaseDate(a);
        const dateB = parseReleaseDate(b);

        if (dateA !== null && dateB !== null) return dateA - dateB;
        if (dateA !== null) return -1;
        if (dateB !== null) return 1;

        return (a.year ?? 0) - (b.year ?? 0);
    });

    const nextUpcoming = sortedUpcoming[0];
    const upcomingGrid = sortedUpcoming.slice(0, 4);

    const nextUpcomingRelease = nextUpcoming
        ? formatReleaseDate(nextUpcoming.releaseDate || nextUpcoming.release_date, nextUpcoming.release_month || nextUpcoming.releaseMonth, nextUpcoming.year)
        : null;

    const scrollToContent = () => {
        const element = document.getElementById('highlights');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const upcomingHighlight = nextUpcoming ? (
        <div className="hero-upcoming">
            <div className="hero-upcoming__thumb">
                <img
                    src={nextUpcoming.imageUrl || FALLBACK_POSTER}
                    alt={nextUpcoming.title}
                    onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== FALLBACK_POSTER) target.src = FALLBACK_POSTER;
                    }}
                />
            </div>
            <div className="hero-upcoming__body">
                <p className="section-eyebrow">Next upcoming movie</p>
                <h3 className="section-title">{nextUpcoming.title}</h3>
                <div className="upcoming-meta">
                    <span className="upcoming-pill">
                        {nextUpcomingRelease ? `Releases ${nextUpcomingRelease}` : 'Release TBA'}
                    </span>
                    <span className={`upcoming-pill upcoming-pill--${(nextUpcoming.anticipation_level || 'medium')}`}>
                        Anticipation: {nextUpcoming.anticipation_level ? nextUpcoming.anticipation_level[0].toUpperCase() + nextUpcoming.anticipation_level.slice(1) : 'Medium'}
                    </span>
                </div>
            </div>
        </div>
    ) : null;

    return (
        <div className="public-page">
            <Hero onStartExploring={scrollToContent} secondarySlot={upcomingHighlight} />

            <div className="content-shell content-shell--compact" id="highlights">
                <section className="section-card">
                    <div className="section-head">
                        <div>
                            <p className="section-eyebrow">What's Next</p>
                            <h2 className="section-title">Upcoming Releases</h2>
                        </div>
                        <div className="section-actions">
                            <button
                                className="ghost-link"
                                onClick={() => navigate('/upcoming')}
                            >
                                View all upcoming
                            </button>
                        </div>
                    </div>

                    <div className="movies-grid">
                        {upcomingGrid.map(movie => (
                            <MovieCard
                                key={movie.id}
                                movie={movie}
                                onClick={setSelectedMovie}
                            />
                        ))}
                    </div>
                </section>
            </div>

            {selectedMovie && (
                <MovieDetailsModal
                    movie={selectedMovie}
                    onClose={() => setSelectedMovie(null)}
                    onWatch={() => alert(`Starting playback for: ${selectedMovie.title}`)}
                />
            )}
        </div>
    );
};
