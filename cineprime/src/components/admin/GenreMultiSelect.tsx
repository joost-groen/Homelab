import React, { useEffect, useRef, useState } from 'react';

interface GenreMultiSelectProps {
    availableGenres: string[];
    selected: string[];
    onChange: (genres: string[]) => void;
    placeholder?: string;
}

const GenreMultiSelect: React.FC<GenreMultiSelectProps> = ({ availableGenres, selected, onChange, placeholder }) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const toggleGenre = (genre: string) => {
        const isSelected = selected.includes(genre);
        const next = isSelected ? selected.filter((g) => g !== genre) : [...selected, genre];
        onChange(next);
    };

    const label = selected.length
        ? selected.join(', ')
        : placeholder || 'Select genres';

    return (
        <div className={`genre-multi ${open ? 'is-open' : ''}`} ref={containerRef}>
            <button
                type="button"
                className="admin-btn admin-btn-ghost genre-multi__trigger"
                onClick={() => setOpen((o) => !o)}
            >
                <span className="genre-multi__label">{label}</span>
                <span className="genre-multi__chevron">▾</span>
            </button>

            {open && (
                <div className="genre-multi__menu">
                    {availableGenres.length === 0 ? (
                        <p className="muted-text">No genres yet. Add one below.</p>
                    ) : (
                        availableGenres.map((genre) => {
                            const isSelected = selected.includes(genre);
                            return (
                                <label
                                    key={genre}
                                    className={`genre-option ${isSelected ? 'is-selected' : ''}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={isSelected}
                                        onChange={() => toggleGenre(genre)}
                                    />
                                    <span>{genre}</span>
                                </label>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
};

export default GenreMultiSelect;
