import React from 'react';
import { TicketCard } from '../components/TicketCard';
import { useMovies } from '../context/MovieContext';
import './Tickets.css';

export const Tickets: React.FC = () => {
    const { tickets, ticketsLoading } = useMovies();

    return (
        <div className="public-page">
            <div className="content-shell">
                <section className="section-card tickets-hero">
                    <div className="section-head">
                        <div>
                            <p className="section-eyebrow">Tickets</p>
                            <h1 className="section-title">Curated bundles for your next watch</h1>
                        </div>
                        <div className="tickets-legend">
                            <span className="ticket-chip" aria-hidden="true">Admit one</span>
                            <span className="ticket-chip ticket-chip--accent" aria-hidden="true">Double feature</span>
                        </div>
                    </div>
                    <p className="tickets-lead">
                        Each ticket pairs a vibe with a line-up, just like “A great Sci-Fi experience — Dune &amp; Dune 2”.
                        Grab one, press play, and let the night program itself. Badges are decorative — your lineup lives below.
                    </p>

                    {ticketsLoading ? (
                        <div className="tickets-empty">Loading tickets...</div>
                    ) : tickets.length === 0 ? (
                        <div className="tickets-empty">No tickets yet. Check back soon for the next curated double feature.</div>
                    ) : (
                        <div className="tickets-grid">
                            {tickets.map((ticket) => (
                                <TicketCard key={ticket.id} ticket={ticket} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
};
