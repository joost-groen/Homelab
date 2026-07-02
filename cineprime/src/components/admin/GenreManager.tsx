import React, { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useMovies } from '../../context/MovieContext';
import './AdminStyles.css';

interface GenreManagerProps {
    onGenresUpdated: () => Promise<void>;
}

const GenreManager: React.FC<GenreManagerProps> = ({ onGenresUpdated }) => {
    const { genres } = useMovies();
    const [newGenre, setNewGenre] = useState('');
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);

    const handleAddGenre = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = newGenre.trim();
        if (!trimmed) return;

        setSaving(true);
        const { error } = await supabase
            .from('genres')
            .insert([{ name: trimmed }]);

        if (error) {
            alert('Error adding genre: ' + error.message);
        } else {
            setNewGenre('');
            await onGenresUpdated();
        }
        setSaving(false);
    };

    const handleDeleteGenre = async (name: string) => {
        if (!confirm(`Remove genre "${name}"?`)) return;

        setDeleting(name);
        const { error } = await supabase
            .from('genres')
            .delete()
            .eq('name', name);

        if (error) {
            alert('Error deleting genre: ' + error.message);
        } else {
            await onGenresUpdated();
        }
        setDeleting(null);
    };

    return (
        <section className="admin-card">
            <div className="admin-card__header">
                <div>
                    <p className="admin-eyebrow">Taxonomy</p>
                    <h3 className="admin-section-title">Manage Genres</h3>
                </div>
            </div>

            <form className="admin-form" onSubmit={handleAddGenre}>
                <label className="input-label" htmlFor="new-genre">Add genre</label>
                <div className="input-row">
                    <input
                        id="new-genre"
                        type="text"
                        value={newGenre}
                        onChange={(e) => setNewGenre(e.target.value)}
                        placeholder="e.g. Action"
                        className="admin-input"
                    />
                    <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : 'Add'}
                    </button>
                </div>
            </form>

            <div className="genre-list genre-list--chips">
                {genres.length === 0 ? (
                    <p className="muted-text">No genres yet. Add one above.</p>
                ) : (
                    genres.map((g) => (
                        <span key={g} className="genre-pill genre-pill--with-action">
                            {g}
                            <button
                                type="button"
                                onClick={() => handleDeleteGenre(g)}
                                disabled={deleting === g}
                                className="pill-action"
                            >
                                {deleting === g ? '...' : 'x'}
                            </button>
                        </span>
                    ))
                )}
            </div>
        </section>
    );
};

export default GenreManager;
