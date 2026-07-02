import React, { useState } from 'react';
import { MovieCard } from './MovieCard';
import type { Movie } from './MovieCard';
import { MovieDetailsModal } from './MovieDetailsModal';
import { useMovies } from '../context/MovieContext';
import './RecommendationEngine.css';

interface RecommendationEngineProps {
    view: 'all' | 'movies' | 'tv';
}

export const RecommendationEngine: React.FC<RecommendationEngineProps> = ({ view }) => {
    const [activeGenre, setActiveGenre] = useState("All");
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const { movies, genres } = useMovies();

    const genreFilters = ["All", ...genres];

    const parseSeasonNumber = (value: unknown) => {
        if (value === null || value === undefined) return null;
        const num = Number(value);
        if (Number.isFinite(num)) return num;
        const extracted = String(value).match(/(\d+)/);
        return extracted ? Number(extracted[1]) : null;
    };

    React.useEffect(() => {
        if (activeGenre !== "All" && !genreFilters.includes(activeGenre)) {
            setActiveGenre("All");
        }
        // We only want to run when the genre list changes
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [genres]);

    const getFilteredMovies = () => {
        let filtered = movies;

        // Filter by view
        if (view === 'movies') {
            filtered = filtered.filter(m => {
                const isUpcoming = m.is_upcoming ?? m.isupcoming ?? false;
                return m.type === 'movie' && !isUpcoming;
            });
        } else if (view === 'tv') {
            filtered = filtered.filter(m => {
                const isUpcoming = m.is_upcoming ?? m.isupcoming ?? false;
                const seasonNumber = parseSeasonNumber((m as any).upcoming_season ?? (m as any).upcomingSeason);
                const watchableUpcoming = isUpcoming && seasonNumber !== null && seasonNumber > 1;
                return m.type === 'tv' && (!isUpcoming || watchableUpcoming);
            });
        }

        // Filter by genre
        if (activeGenre !== "All") {
            filtered = filtered.filter(movie => movie.genre.includes(activeGenre));
        }

        return filtered;
    };

    const filteredMovies = getFilteredMovies();

    const getTitle = () => {
        switch (view) {
            case 'movies': return 'Movies';
            case 'tv': return 'TV Shows';
            default: return 'Recommended for You';
        }
    };

    return (
        <section className="section-card recommendation-engine" id="recommendations">
            <div className="section-head">
                <div>
                    <p className="section-eyebrow">Browse</p>
                    <h2 className="section-title">{getTitle()}</h2>
                </div>
                <div className="filters">
                    {genreFilters.map(genre => (
                        <button
                            key={genre}
                            className={`filter-chip ${activeGenre === genre ? 'active' : ''}`}
                            onClick={() => setActiveGenre(genre)}
                        >
                            {genre}
                        </button>
                    ))}
                </div>
            </div>

            {filteredMovies.length === 0 ? (
                <div className="empty-state">
                    <p>No titles found.</p>
                </div>
            ) : (
                <div className="movies-grid">
                    {filteredMovies.map(movie => (
                        <MovieCard
                            key={movie.id}
                            movie={movie}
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
        </section>
    );
};
