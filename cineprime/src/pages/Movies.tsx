import React from 'react';
import { RecommendationEngine } from '../components/RecommendationEngine';
import { useMovies } from '../context/MovieContext';
import { WeeklyMoviesRow } from '../components/WeeklySpotlight';
import { MovieDetailsModal } from '../components/MovieDetailsModal';
import type { Movie } from '../components/MovieCard';
import '../components/WeeklySpotlight.css';

export const Movies: React.FC = () => {
    const { movies } = useMovies();
    const [selected, setSelected] = React.useState<Movie | null>(null);
    const weeklyMovies = movies.filter((m) => m.type === 'movie' && !(m.is_upcoming || m.isupcoming) && m.is_weekly_pick);

    return (
        <div className="public-page">
            <div className="content-shell">
                <WeeklyMoviesRow title="Movies of the Week" items={weeklyMovies} onSelect={setSelected} />
                <RecommendationEngine view="movies" />
            </div>
            {selected && (
                <MovieDetailsModal
                    movie={selected}
                    onClose={() => setSelected(null)}
                    onWatch={() => alert(`Starting playback for: ${selected.title}`)}
                />
            )}
        </div>
    );
};
