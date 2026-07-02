import React from 'react';
import type { Movie } from './MovieCard';
import { MovieCard } from './MovieCard';
import './WeeklySpotlight.css';

interface WeeklyMoviesProps {
    title: string;
    items: Movie[];
    onSelect: (movie: Movie) => void;
}

export const WeeklyMoviesRow: React.FC<WeeklyMoviesProps> = ({ title, items, onSelect }) => {
    if (items.length === 0) return null;

    return (
        <section className="section-card weekly-spotlight">
            <div className="weekly-spotlight__header">
                <div>
                    <p className="section-eyebrow">Weekly picks</p>
                    <h2 className="section-title">{title}</h2>
                </div>
            </div>
            <div className="weekly-spotlight__list">
                {items.map((movie) => (
                    <MovieCard key={movie.id} movie={movie} onClick={onSelect} />
                ))}
            </div>
        </section>
    );
};


