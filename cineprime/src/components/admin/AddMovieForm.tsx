import React, { useState } from 'react';
import { searchTMDB, getTMDBImageUrl, type TMDBResult } from '../../lib/tmdb';
import { supabase } from '../../lib/supabase';
import './AdminStyles.css';
import GenreMultiSelect from './GenreMultiSelect';

const AddMovieForm: React.FC<{ onMovieAdded: () => void; availableGenres: string[] }> = ({ onMovieAdded, availableGenres }) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<TMDBResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [adding, setAdding] = useState<number | null>(null);
    const [genreSelections, setGenreSelections] = useState<Record<number, string[]>>({});

    React.useEffect(() => {
        setGenreSelections((prev) => {
            let changed = false;
            const next: Record<number, string[]> = {};
            Object.entries(prev).forEach(([id, list]) => {
                const filtered = list.filter((g) => availableGenres.includes(g));
                next[Number(id)] = filtered;
                if (filtered.length !== list.length) changed = true;
            });
            return changed ? next : prev;
        });
    }, [availableGenres]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim()) return;

        setLoading(true);
        const data = await searchTMDB(query);
        // Filter out people, only show movies and tv
        const filtered = data.filter(item => item.media_type === 'movie' || item.media_type === 'tv');
        setResults(filtered);
        setGenreSelections({});
        setLoading(false);
    };

    const handleAdd = async (item: TMDBResult) => {
        setAdding(item.id);

        const type = item.media_type;
        const title = item.title || item.name || 'Unknown Title';
        const date = item.release_date || item.first_air_date;
        const year = date ? new Date(date).getFullYear() : new Date().getFullYear();
        const rating = typeof item.vote_average === 'number'
            ? Number(item.vote_average.toFixed(1))
            : 0;
        const releaseMonth = item.release_date ? item.release_date.slice(0, 7) : null;

        const selectedGenres = genreSelections[item.id] || [];
        const parsedGenres = selectedGenres.length ? selectedGenres : ['Unknown'];

        const newMovie = {
            title,
            year,
            rating,
            imageUrl: getTMDBImageUrl(item.poster_path),
            backdropUrl: getTMDBImageUrl(item.backdrop_path),
            overview: item.overview,
            type,
            tmdbId: item.id,
            genre: parsedGenres,
            is_highlight: false,
            is_upcoming: false,
            isupcoming: false,
            release_month: releaseMonth
        };

        const { error } = await supabase
            .from('movies')
            .insert([newMovie]);

        if (error) {
            console.error('Error adding movie:', error);
            alert('Error adding movie: ' + error.message);
        } else {
            alert('Movie added successfully!');
            onMovieAdded();
            // Remove from results or mark as added?
        }
        setAdding(null);
    };

    const handleGenreSelectChange = (id: number, next: string[]) => {
        setGenreSelections((prev) => ({ ...prev, [id]: next }));
    };

    return (
        <div className="admin-card">
            <div className="admin-card__header">
                <div>
                    <p className="admin-eyebrow">Add content</p>
                    <h3 className="admin-section-title">Add New Movie/Show</h3>
                </div>
            </div>

            {availableGenres.length === 0 && (
                <p className="muted-text">Add genres in the manager above to assign them here.</p>
            )}

            <form onSubmit={handleSearch} className="admin-form">
                <label className="input-label" htmlFor="search">
                    Search TMDB
                </label>
                <div className="input-row">
                    <input
                        id="search"
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for a movie or TV show..."
                        className="admin-input"
                    />
                    <button
                        type="submit"
                        disabled={loading}
                        className="admin-btn admin-btn-primary"
                    >
                        {loading ? 'Searching...' : 'Search'}
                    </button>
                </div>
            </form>

            {results.length === 0 && !loading && (
                <p className="muted-text">Start typing a title to pull results from TMDB.</p>
            )}

            <div className="result-grid">
                {results.map((item) => (
                    <article key={item.id} className="result-card">
                        <div className="result-thumb">
                            <img
                                src={getTMDBImageUrl(item.poster_path) || 'https://via.placeholder.com/200x300'}
                                alt={item.title || item.name}
                            />
                            <span className="pill">{item.media_type === 'movie' ? 'Movie' : 'TV'}</span>
                        </div>
                        <div className="result-body">
                            <h4 className="result-title">{item.title || item.name}</h4>
                            <p className="media-meta">
                                {item.release_date || item.first_air_date || 'Year unknown'}
                            </p>
                            <p className="result-overview">{item.overview}</p>
                            <label className="input-label">
                                Assign genres
                            </label>
                            <GenreMultiSelect
                                availableGenres={availableGenres}
                                selected={genreSelections[item.id] || []}
                                onChange={(next) => handleGenreSelectChange(item.id, next)}
                                placeholder="Pick from your genre list"
                            />
                            <button
                                onClick={() => handleAdd(item)}
                                disabled={adding === item.id}
                                className="admin-btn admin-btn-secondary"
                            >
                                {adding === item.id ? 'Adding...' : 'Add to Library'}
                            </button>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
};

export default AddMovieForm;
