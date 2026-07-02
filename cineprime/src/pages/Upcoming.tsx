import React from 'react';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailsModal } from '../components/MovieDetailsModal';
import { useMovies } from '../context/MovieContext';

export const Upcoming: React.FC = () => {
    const { movies } = useMovies();
    const [selectedMovie, setSelectedMovie] = React.useState<typeof movies[number] | null>(null);
    const upcoming = movies.filter(m => m.is_upcoming || m.isupcoming);
    const parseReleaseDate = (movie: typeof upcoming[number]) => {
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

    const sorted = [...upcoming].sort((a, b) => {
        const dateA = parseReleaseDate(a);
        const dateB = parseReleaseDate(b);

        if (dateA !== null && dateB !== null) return dateA - dateB;
        if (dateA !== null) return -1;
        if (dateB !== null) return 1;

        return (a.year ?? 0) - (b.year ?? 0);
    });

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="section-header mb-md">
                <h2 className="section-title text-2xl font-bold">Coming Soon</h2>
                <p className="text-gray-400">Get ready for the latest releases curated by the team.</p>
            </div>

            {sorted.length === 0 ? (
                <p className="text-gray-400">No upcoming titles yet. Mark some in the admin dashboard.</p>
            ) : (
                <div className="movies-grid">
                    {sorted.map(movie => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
                            showReleaseDate
                            showAnticipation
                            onClick={setSelectedMovie}
                        />
                    ))}
                </div>
            )}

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
