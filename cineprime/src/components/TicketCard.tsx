import React, { useState } from 'react';
import type { Ticket } from '../types/ticket';
import type { Movie } from './MovieCard';
import { MovieDetailsModal } from './MovieDetailsModal';
import './TicketCard.css';

interface TicketCardProps {
    ticket: Ticket;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket }) => {
    const [selected, setSelected] = useState<Movie | null>(null);
    const lineup = ticket.lineup || [];
    const lineupCount = lineup.length;
    const lineupLabel = `${lineupCount} title${lineupCount === 1 ? '' : 's'}`;

    return (
        <article className="ticket-card">
            <div className="ticket-stub">
                <span className="ticket-stub__label">CinePrime</span>
                <span className="ticket-stub__text">Admit</span>
                <span className="ticket-stub__text ticket-stub__text--bold">One</span>
            </div>
            <div className="ticket-main">
                <div className="ticket-meta">
                    <span className="ticket-tag">Ticket</span>
                    <span className="ticket-dot" aria-hidden="true">•</span>
                    <span className="ticket-tag ticket-tag--accent">{lineupLabel}</span>
                </div>
                <h3 className="ticket-title">{ticket.name}</h3>
                <p className="ticket-description">{ticket.description}</p>
                <div className="ticket-lineup">
                    <p className="ticket-lineup__label">Included titles</p>
                    {lineup.length > 0 ? (
                        <div className="ticket-lineup__list">
                            {lineup.map((movie) => (
                                <button
                                    key={movie.id}
                                    type="button"
                                    className="ticket-lineup__pill"
                                    onClick={() => setSelected(movie)}
                                >
                                    <span className="ticket-lineup__title">{movie.title}</span>
                                    <span className="ticket-lineup__meta">{movie.type === 'movie' ? 'Movie' : 'TV'} · {movie.year}</span>
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="ticket-lineup__empty">Add movies/TV shows in the admin to complete this ticket.</p>
                    )}
                </div>
                <div className="ticket-footer">
                    <span className="ticket-footnote">Quality assured</span>
                    <span className="ticket-footnote ticket-footnote--accent">Lights down</span>
                </div>
            </div>
            {selected && (
                <MovieDetailsModal
                    movie={selected}
                    onClose={() => setSelected(null)}
                    onWatch={() => alert(`Starting playback for: ${selected.title}`)}
                />
            )}
        </article>
    );
};
