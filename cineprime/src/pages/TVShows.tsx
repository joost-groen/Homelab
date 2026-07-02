import React from 'react';
import { RecommendationEngine } from '../components/RecommendationEngine';
import { useMovies } from '../context/MovieContext';
import { WeeklyMoviesRow } from '../components/WeeklySpotlight';
import { MovieDetailsModal } from '../components/MovieDetailsModal';
import type { Movie } from '../components/MovieCard';
import '../components/WeeklySpotlight.css';

export const TVShows: React.FC = () => {
    const { movies } = useMovies();
    const [selected, setSelected] = React.useState<Movie | null>(null);
    const weeklyShows = movies.filter((m) => m.type === 'tv' && !(m.is_upcoming || m.isupcoming) && m.is_weekly_pick);

    return (
        <div className="public-page">
            <div className="content-shell">
                <WeeklyMoviesRow title="Shows of the Week" items={weeklyShows} onSelect={setSelected} />
                <RecommendationEngine view="tv" />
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
