import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import AddMovieForm from '../components/admin/AddMovieForm';
import { useNavigate } from 'react-router-dom';
import { useMovies } from '../context/MovieContext';
import GenreManager from '../components/admin/GenreManager';
import GenreMultiSelect from '../components/admin/GenreMultiSelect';

import '../components/admin/AdminStyles.css';

interface Movie {
    id: number;
    title: string;
    year: number;
    type: 'movie' | 'tv';
    imageUrl: string;
    genre: string[];
    is_highlight?: boolean;
    is_weekly_pick?: boolean;
    is_upcoming?: boolean;
    isupcoming?: boolean;
    release_date?: string | null;
    releaseDate?: string | null;
    release_month?: string | null;
    releaseMonth?: string | null;
    anticipation_level?: 'low' | 'medium' | 'high';
    upcoming_season?: string | number | null;
    upcomingSeason?: string | number | null;
}

const AdminDashboard: React.FC = () => {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [genreSelections, setGenreSelections] = useState<Record<number, string[]>>({});
    const [savingGenres, setSavingGenres] = useState<number | null>(null);
    const [highlightSaving, setHighlightSaving] = useState<number | null>(null);
    const [weeklySavingMovie, setWeeklySavingMovie] = useState<number | null>(null);
    const [upcomingSaving, setUpcomingSaving] = useState<number | null>(null);
    const [releaseDates, setReleaseDates] = useState<Record<number, string>>({});
    const [releaseMonths, setReleaseMonths] = useState<Record<number, string>>({});
    const [upcomingSeasons, setUpcomingSeasons] = useState<Record<number, string>>({});
    const [upcomingSeasonSaving, setUpcomingSeasonSaving] = useState<number | null>(null);
    const [releaseDateSaving, setReleaseDateSaving] = useState<number | null>(null);
    const [releaseSaving, setReleaseSaving] = useState<number | null>(null);
    const [anticipationLevels, setAnticipationLevels] = useState<Record<number, 'low' | 'medium' | 'high'>>({});
    const [anticipationSaving, setAnticipationSaving] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'library' | 'genres' | 'weekly'>('overview');
    const navigate = useNavigate();
    const { genres, refreshGenres } = useMovies();

    useEffect(() => {
        checkUser();
        fetchMovies();
        refreshGenres();
    }, []);

    useEffect(() => {
        setGenreSelections((prev) => {
            let changed = false;
            const next: Record<number, string[]> = {};
            Object.entries(prev).forEach(([id, list]) => {
                const filtered = list.filter((g) => genres.includes(g));
                next[Number(id)] = filtered;
                if (filtered.length !== list.length) changed = true;
            });
            return changed ? next : prev;
        });
    }, [genres]);

    const checkUser = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
            navigate('/admin/login');
        }
    };

    const normalizeGenresList = (list: string[]) => {
        const cleaned = list
            .map((g) => g?.trim())
            .filter((g): g is string => Boolean(g));
        const hasUnknown = cleaned.some((g) => g.toLowerCase() === 'unknown');
        if (hasUnknown && cleaned.length > 1) {
            return cleaned.filter((g) => g.toLowerCase() !== 'unknown');
        }
        return cleaned.length ? cleaned : ['Unknown'];
    };

    const fetchMovies = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('movies')
            .select('*')
            .order('id', { ascending: false });

        if (error) {
            console.error('Error fetching movies:', error);
        } else {
            const loaded = data || [];
            const normalizedMovies = loaded.map((item) => ({
                ...item,
                genre: normalizeGenresList((item as any).genre || [])
            }));
            setMovies(normalizedMovies as Movie[]);
            const mapped = loaded.reduce<Record<number, string[]>>((acc, item) => {
                acc[item.id] = normalizeGenresList((item as any).genre || []);
                return acc;
            }, {});
            setGenreSelections(mapped);

            const mappedDates = loaded.reduce<Record<number, string>>((acc, item) => {
                const raw = (item as any).release_date || (item as any).releaseDate;
                acc[item.id] = typeof raw === 'string' ? raw : '';
                return acc;
            }, {});
            setReleaseDates(mappedDates);

            const mappedMonths = loaded.reduce<Record<number, string>>((acc, item) => {
                const raw = (item as any).release_month || (item as any).releaseMonth;
                acc[item.id] = typeof raw === 'string' ? raw : '';
                return acc;
            }, {});
            setReleaseMonths(mappedMonths);

            const mappedSeasons = loaded.reduce<Record<number, string>>((acc, item) => {
                const raw = (item as any).upcoming_season ?? (item as any).upcomingSeason;
                if (raw === null || raw === undefined) {
                    acc[item.id] = '';
                } else {
                    acc[item.id] = String(raw);
                }
                return acc;
            }, {});
            setUpcomingSeasons(mappedSeasons);

            const mappedAnticipation = loaded.reduce<Record<number, 'low' | 'medium' | 'high'>>((acc, item) => {
                const raw = (item as any).anticipation_level || (item as any).anticipation;
                acc[item.id] = normalizeAnticipation(raw);
                return acc;
            }, {});
            setAnticipationLevels(mappedAnticipation);
        }
        setLoading(false);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this item?')) return;

        const { error } = await supabase
            .from('movies')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Error deleting: ' + error.message);
        } else {
            fetchMovies();
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/admin/login');
    };

    const handleGenreSelectChange = (id: number, next: string[]) => {
        setGenreSelections((prev) => ({ ...prev, [id]: next }));
    };

    const handleSaveGenres = async (movie: Movie) => {
        const genreArray = normalizeGenresList(genreSelections[movie.id] || []);

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setSavingGenres(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ genre: genreArray }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, genre');

        if (error) {
            alert('Error updating genres: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not save genres. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, genre: genreArray } : item
                )
            );
            setGenreSelections((prev) => ({ ...prev, [movie.id]: genreArray }));
        }
        setSavingGenres(null);
    };

    const handleToggleHighlight = async (movie: Movie) => {
        const nextValue = !movie.is_highlight;

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setHighlightSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ is_highlight: nextValue }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, is_highlight');

        if (error) {
            alert('Error updating highlight: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not update highlight. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, is_highlight: nextValue } : item
                )
            );
        }
        setHighlightSaving(null);
    };

    const handleToggleWeeklyMovie = async (movie: Movie) => {
        const nextValue = !movie.is_weekly_pick;

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setWeeklySavingMovie(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ is_weekly_pick: nextValue }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, is_weekly_pick');

        if (error) {
            console.error('Error updating weekly pick:', error);
            alert('Error updating weekly pick. Please ensure a boolean column "is_weekly_pick" exists on the movies table.');
        } else if (!data?.length || count === 0) {
            alert('Could not update weekly pick. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, is_weekly_pick: nextValue } : item
                )
            );
        }
        setWeeklySavingMovie(null);
    };

    const handleToggleUpcoming = async (movie: Movie) => {
        const current = movie.is_upcoming ?? movie.isupcoming ?? false;
        const nextValue = !current;

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setUpcomingSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ is_upcoming: nextValue, isupcoming: nextValue }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, is_upcoming, isupcoming');

        if (error) {
            alert('Error updating upcoming status: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not update upcoming status. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id
                        ? { ...item, is_upcoming: nextValue, isupcoming: nextValue }
                        : item
                )
            );
        }
        setUpcomingSaving(null);
    };

    const handleUpcomingSeasonChange = (id: number, value: string) => {
        setUpcomingSeasons((prev) => ({ ...prev, [id]: value }));
    };

    const normalizeUpcomingSeason = (value: string) => {
        const trimmed = value.trim();
        if (!trimmed) return '';

        const numeric = Number(trimmed);
        if (!Number.isNaN(numeric) && Number.isInteger(numeric) && numeric > 0) {
            return String(numeric);
        }

        return trimmed;
    };

    const handleSaveUpcomingSeason = async (movie: Movie) => {
        const seasonValue = normalizeUpcomingSeason(upcomingSeasons[movie.id] || '');

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setUpcomingSeasonSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ upcoming_season: seasonValue || null }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, upcoming_season');

        if (error) {
            alert('Error saving upcoming season: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not save season. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id
                        ? { ...item, upcoming_season: seasonValue || null }
                        : item
                )
            );
            setUpcomingSeasons((prev) => ({ ...prev, [movie.id]: seasonValue }));
        }
        setUpcomingSeasonSaving(null);
    };

    const handleReleaseMonthChange = (id: number, value: string) => {
        setReleaseMonths((prev) => ({ ...prev, [id]: value }));
    };

    const normalizeReleaseMonth = (value: string, year?: number) => {
        const trimmed = value.trim();
        if (!trimmed) return '';

        const yymm = trimmed.match(/^(\d{4})-(\d{1,2})$/);
        if (yymm) {
            const m = Number(yymm[2]);
            if (m >= 1 && m <= 12) {
                return `${yymm[1]}-${String(m).padStart(2, '0')}`;
            }
            return '';
        }

        const mmOnly = trimmed.match(/^(\d{1,2})$/);
        if (mmOnly) {
            const m = Number(mmOnly[1]);
            if (m >= 1 && m <= 12) {
                const resolvedYear = year ?? new Date().getFullYear();
                return `${resolvedYear}-${String(m).padStart(2, '0')}`;
            }
        }

        return '';
    };

    const handleReleaseDateChange = (id: number, value: string) => {
        setReleaseDates((prev) => ({ ...prev, [id]: value }));
    };

    const normalizeReleaseDate = (value: string) => {
        const trimmed = value.trim();
        if (!trimmed) return '';
        const parsed = new Date(trimmed);
        if (Number.isNaN(parsed.getTime())) return '';
        // store as YYYY-MM-DD
        return parsed.toISOString().slice(0, 10);
    };

    const normalizeAnticipation = (value?: string) => {
        const lowered = (value || '').toLowerCase();
        if (lowered === 'low' || lowered === 'medium' || lowered === 'high') return lowered as 'low' | 'medium' | 'high';
        return 'medium';
    };

    const handleSaveReleaseMonth = async (movie: Movie) => {
        const monthValue = releaseMonths[movie.id] || '';
        const normalized = normalizeReleaseMonth(monthValue, movie.year);

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setReleaseSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ release_month: normalized || null }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, release_month');

        if (error) {
            alert('Error saving release month: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not save release month. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, release_month: normalized } : item
                )
            );
            setReleaseMonths((prev) => ({ ...prev, [movie.id]: normalized }));
        }
        setReleaseSaving(null);
    };

    const handleSaveReleaseDate = async (movie: Movie) => {
        const dateValue = releaseDates[movie.id] || '';
        const normalized = normalizeReleaseDate(dateValue);

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setReleaseDateSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ release_date: normalized || null }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, release_date');

        if (error) {
            alert('Error saving release date: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not save release date. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, release_date: normalized || null } : item
                )
            );
            setReleaseDates((prev) => ({ ...prev, [movie.id]: normalized }));
        }
        setReleaseDateSaving(null);
    };



    const handleAnticipationChange = (id: number, value: string) => {
        setAnticipationLevels((prev) => ({
            ...prev,
            [id]: normalizeAnticipation(value)
        }));
    };

    const handleSaveAnticipation = async (movie: Movie) => {
        const level = normalizeAnticipation(anticipationLevels[movie.id]);

        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        if (sessionError || !sessionData.session) {
            alert('Your session has expired. Please log in again to save changes.');
            navigate('/admin/login');
            return;
        }

        setAnticipationSaving(movie.id);
        const { error, data, count } = await supabase
            .from('movies')
            .update({ anticipation_level: level }, { count: 'exact' })
            .eq('id', movie.id)
            .select('id, anticipation_level');

        if (error) {
            alert('Error saving anticipation: ' + error.message);
        } else if (!data?.length || count === 0) {
            alert('Could not save anticipation. Please make sure you are logged in and have permission to edit.');
        } else {
            setMovies((prev) =>
                prev.map((item) =>
                    item.id === movie.id ? { ...item, anticipation_level: level } : item
                )
            );
            setAnticipationLevels((prev) => ({ ...prev, [movie.id]: level }));
        }
        setAnticipationSaving(null);
    };

    const upcomingList = movies.filter((m) => (m.is_upcoming || m.isupcoming));
    const movieList = movies.filter((m) => m.type === 'movie' && !(m.is_upcoming || m.isupcoming));
    const tvList = movies.filter((m) => m.type === 'tv' && !(m.is_upcoming || m.isupcoming));
    const statCards = [
        { label: 'Movies', value: movieList.length },
        { label: 'TV shows', value: tvList.length },
        { label: 'Upcoming', value: upcomingList.length },
        { label: 'Genres', value: genres.length }
    ];

    const renderMediaSection = (title: string, items: Movie[], emptyCopy: string) => (
        <section className="admin-card">
            <div className="admin-card__header">
                <div>
                    <p className="admin-eyebrow">Library</p>
                    <h3 className="admin-section-title">{title} ({items.length})</h3>
                </div>
            </div>

            {loading ? (
                <p className="muted-text">Loading titles...</p>
            ) : items.length ? (
                <div className="media-grid">
                    {items.map((movie) => (
                        <article key={movie.id} className="media-card">
                            <div className="media-thumb">
                                <img src={movie.imageUrl} alt={movie.title} />
                                <span className="pill">{movie.type === 'movie' ? 'Movie' : 'TV'}</span>
                            </div>
                            <div className="media-body">
                                <h4 className="media-title">{movie.title}</h4>
                                <p className="media-meta">{movie.year}</p>
                                <div className="genre-list">
                                    {movie.genre && movie.genre.length > 0 ? (
                                        movie.genre.map((g) => (
                                            <span key={g} className="genre-pill">{g}</span>
                                        ))
                                    ) : (
                                        <span className="muted-text">No genres set</span>
                                    )}
                                </div>
                                <div className="genre-editor">
                                    <GenreMultiSelect
                                        availableGenres={genres}
                                        selected={genreSelections[movie.id] || []}
                                        onChange={(next) => handleGenreSelectChange(movie.id, next)}
                                        placeholder="Assign genres"
                                    />
                                    <button
                                        onClick={() => handleSaveGenres(movie)}
                                        disabled={savingGenres === movie.id}
                                        className="admin-btn admin-btn-secondary genre-save-btn"
                                        aria-label="Save genres"
                                    >
                                        {savingGenres === movie.id ? (
                                            <span className="loading-dot">...</span>
                                        ) : (
                                            <svg
                                                className="icon-check"
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                                <div className="media-actions">
                                    {(movie.is_upcoming || movie.isupcoming) && (
                                        <div className="release-controls">
                                            {movie.type === 'tv' && (
                                                <>
                                                    <label className="input-label">Upcoming season</label>
                                                    <div className="release-controls__row">
                                                        <input
                                                            type="text"
                                                            value={upcomingSeasons[movie.id] || ''}
                                                            onChange={(e) => handleUpcomingSeasonChange(movie.id, e.target.value)}
                                                            placeholder="e.g. 3"
                                                            className="admin-input admin-input--compact"
                                                        />
                                                        <button
                                                            onClick={() => handleSaveUpcomingSeason(movie)}
                                                            disabled={upcomingSeasonSaving === movie.id}
                                                            className="admin-btn admin-btn-secondary admin-btn-compact"
                                                        >
                                                            {upcomingSeasonSaving === movie.id ? 'Saving...' : 'Save season'}
                                                        </button>
                                                    </div>
                                                </>
                                            )}
                                            <label className="input-label">Release date</label>
                                            <div className="release-controls__row">
                                                <input
                                                    type="date"
                                                    value={releaseDates[movie.id] || ''}
                                                    onChange={(e) => handleReleaseDateChange(movie.id, e.target.value)}
                                                    placeholder="YYYY-MM-DD"
                                                    className="admin-input admin-input--compact"
                                                />
                                                <button
                                                    onClick={() => handleSaveReleaseDate(movie)}
                                                    disabled={releaseDateSaving === movie.id}
                                                    className="admin-btn admin-btn-secondary admin-btn-compact"
                                                >
                                                    {releaseDateSaving === movie.id ? 'Saving...' : 'Save date'}
                                                </button>
                                            </div>
                                            <label className="input-label">Release month (if date not set)</label>
                                            <div className="release-controls__row">
                                                <input
                                                    type="text"
                                                    value={releaseMonths[movie.id] || ''}
                                                    onChange={(e) => handleReleaseMonthChange(movie.id, e.target.value)}
                                                    placeholder="YYYY-MM or 1-12"
                                                    className="admin-input admin-input--compact"
                                                />
                                                <button
                                                    onClick={() => handleSaveReleaseMonth(movie)}
                                                    disabled={releaseSaving === movie.id}
                                                    className="admin-btn admin-btn-secondary admin-btn-compact"
                                                >
                                                    {releaseSaving === movie.id ? 'Saving...' : 'Save month'}
                                                </button>
                                            </div>
                                            <label className="input-label">Anticipation (upcoming hype)</label>
                                            <div className="release-controls__row">
                                                <select
                                                    className="admin-input admin-input--compact"
                                                    value={anticipationLevels[movie.id] || 'medium'}
                                                    onChange={(e) => handleAnticipationChange(movie.id, e.target.value)}
                                                >
                                                    <option value="low">Low</option>
                                                    <option value="medium">Medium</option>
                                                    <option value="high">High</option>
                                                </select>
                                                <button
                                                    onClick={() => handleSaveAnticipation(movie)}
                                                    disabled={anticipationSaving === movie.id}
                                                    className="admin-btn admin-btn-secondary admin-btn-compact"
                                                >
                                                    {anticipationSaving === movie.id ? 'Saving...' : 'Save level'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    <div className="media-actions__row">
                                        <button
                                            onClick={() => handleToggleUpcoming(movie)}
                                            disabled={upcomingSaving === movie.id}
                                            className={`admin-btn admin-btn-compact ${movie.is_upcoming || movie.isupcoming ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
                                        >
                                            {upcomingSaving === movie.id
                                                ? 'Saving...'
                                                : movie.is_upcoming || movie.isupcoming
                                                    ? 'Unmark upcoming'
                                                    : 'Mark as upcoming'}
                                        </button>
                                        <button
                                            onClick={() => handleToggleHighlight(movie)}
                                            disabled={highlightSaving === movie.id}
                                            className={`admin-btn admin-btn-compact ${movie.is_highlight ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
                                        >
                                            {highlightSaving === movie.id
                                                ? 'Saving...'
                                                : movie.is_highlight
                                                    ? 'Unmark highlight'
                                                    : 'Mark as highlight'}
                                        </button>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(movie.id)}
                                        className="admin-btn admin-btn-ghost admin-btn-ghost--danger media-actions__delete"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="muted-text">{emptyCopy}</p>
            )}
        </section>
    );

    return (
        <div className="admin-page">
            <div className="admin-shell">
                <div className="admin-topbar">
                    <div>
                        <p className="admin-eyebrow">Content control</p>
                        <h1 className="admin-title">Admin Dashboard</h1>
                    </div>
                    <button onClick={handleLogout} className="admin-btn admin-btn-ghost">
                        Logout
                    </button>
                </div>

                <div className="admin-tabs">
                    {[
                        { id: 'overview', label: 'Overview' },
                        { id: 'weekly', label: 'Weekly picks' },
                        { id: 'library', label: 'Library' },
                        { id: 'genres', label: 'Genres' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            className={`admin-tab ${activeTab === tab.id ? 'is-active' : ''}`}
                            onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {activeTab === 'overview' && (
                    <section className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <p className="admin-eyebrow">Snapshot</p>
                                <h3 className="admin-section-title">Your catalog at a glance</h3>
                            </div>
                        </div>
                        <div className="admin-stats">
                            {statCards.map((stat) => (
                                <div key={stat.label} className="admin-stat">
                                    <p className="admin-stat__label">{stat.label}</p>
                                    <p className="admin-stat__value">
                                        {stat.value}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="admin-quick-actions">
                            <button className="admin-btn admin-btn-primary" onClick={() => setActiveTab('library')}>
                                Add or edit library
                            </button>

                            <button className="admin-btn admin-btn-secondary" onClick={() => setActiveTab('genres')}>
                                Manage genres
                            </button>
                        </div>
                    </section>
                )}

                {activeTab === 'weekly' && (
                    <section className="admin-card">
                        <div className="admin-card__header">
                            <div>
                                <p className="admin-eyebrow">Spotlight</p>
                                <h3 className="admin-section-title">Weekly recommendations</h3>
                            </div>
                        </div>
                        <p className="muted-text">Mark titles as this week&apos;s picks. These appear at the top of the Movies and TV Shows pages.</p>
                        <div className="admin-weekly-grid">
                            <div className="admin-weekly-column">
                                <h4 className="admin-section-title">Movies</h4>
                                <div className="admin-weekly-list">
                                    {movieList.slice(0, 12).map((movie) => (
                                        <div key={movie.id} className="admin-weekly-row">
                                            <div>
                                                <p className="admin-weekly-title">{movie.title}</p>
                                                <p className="admin-weekly-meta">{movie.year} · {movie.genre[0] || 'Genre'}</p>
                                            </div>
                                            <button
                                                className={`admin-btn admin-btn-compact ${movie.is_weekly_pick ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
                                                disabled={weeklySavingMovie === movie.id}
                                                onClick={() => handleToggleWeeklyMovie(movie)}
                                            >
                                                {weeklySavingMovie === movie.id
                                                    ? 'Saving...'
                                                    : movie.is_weekly_pick
                                                        ? 'Unmark'
                                                        : 'Mark weekly'}
                                            </button>
                                        </div>
                                    ))}
                                    {movieList.length === 0 && <p className="muted-text">No movies yet.</p>}
                                </div>
                            </div>
                            <div className="admin-weekly-column">
                                <h4 className="admin-section-title">TV Shows</h4>
                                <div className="admin-weekly-list">
                                    {tvList.slice(0, 12).map((show) => (
                                        <div key={show.id} className="admin-weekly-row">
                                            <div>
                                                <p className="admin-weekly-title">{show.title}</p>
                                                <p className="admin-weekly-meta">{show.year} · {show.genre[0] || 'Genre'}</p>
                                            </div>
                                            <button
                                                className={`admin-btn admin-btn-compact ${show.is_weekly_pick ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
                                                disabled={weeklySavingMovie === show.id}
                                                onClick={() => handleToggleWeeklyMovie(show)}
                                            >
                                                {weeklySavingMovie === show.id
                                                    ? 'Saving...'
                                                    : show.is_weekly_pick
                                                        ? 'Unmark'
                                                        : 'Mark weekly'}
                                            </button>
                                        </div>
                                    ))}
                                    {tvList.length === 0 && <p className="muted-text">No TV shows yet.</p>}
                                </div>
                            </div>

                        </div>
                    </section>
                )}

                {activeTab === 'library' && (
                    <>
                        <AddMovieForm onMovieAdded={fetchMovies} availableGenres={genres} />
                        {renderMediaSection('Upcoming content', upcomingList, 'No upcoming titles yet.')}
                        {renderMediaSection('Movies', movieList, 'No movies yet.')}
                        {renderMediaSection('TV Shows', tvList, 'No TV shows yet.')}
                    </>
                )}



                {activeTab === 'genres' && (
                    <GenreManager onGenresUpdated={refreshGenres} />
                )}
            </div>
        </div>
    );
};

export default AdminDashboard;
