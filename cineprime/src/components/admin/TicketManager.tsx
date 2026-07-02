import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useMovies } from '../../context/MovieContext';
import type { Ticket } from '../../types/ticket';
import type { Movie as MovieType } from '../MovieCard';
import './AdminStyles.css';

interface TicketManagerProps {
    availableMovies: Array<Pick<MovieType, 'id' | 'title' | 'type' | 'year'> & { imageUrl?: string | null }>;
}

const TicketManager: React.FC<TicketManagerProps> = ({ availableMovies }) => {
    const { tickets, ticketsLoading, refreshTickets } = useMovies();
    const [newTicket, setNewTicket] = useState({ name: '', description: '' });
    const [drafts, setDrafts] = useState<Record<number, { name: string; description: string }>>({});
    const [lineups, setLineups] = useState<Record<number, number[]>>({});
    const [addSelection, setAddSelection] = useState<Record<number, number | ''>>({});
    const [creating, setCreating] = useState(false);
    const [savingId, setSavingId] = useState<number | null>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [lineupSaving, setLineupSaving] = useState<number | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const mapped = tickets.reduce<Record<number, { name: string; description: string }>>((acc, ticket) => {
            acc[ticket.id] = { name: ticket.name, description: ticket.description || '' };
            return acc;
        }, {});
        setDrafts(mapped);

        const mappedLineups = tickets.reduce<Record<number, number[]>>((acc, ticket) => {
            acc[ticket.id] = (ticket.lineup || []).map((movie) => movie.id);
            return acc;
        }, {});
        setLineups(mappedLineups);
    }, [tickets]);

    useEffect(() => {
        refreshTickets();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const ensureSession = async () => {
        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) {
            alert('Your session has expired. Please log in again.');
            navigate('/admin/login');
            return false;
        }
        return true;
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        const name = newTicket.name.trim();
        const description = newTicket.description.trim();
        if (!name || !description) {
            alert('Please add both a ticket name and description.');
            return;
        }

        setCreating(true);
        let { error } = await supabase
            .from('tickets')
            .insert([{ name, description }]);

        if (error) {
            alert('Error creating ticket: ' + error.message);
        } else {
            setNewTicket({ name: '', description: '' });
            await refreshTickets();
        }
        setCreating(false);
    };

    const handleUpdate = async (ticket: Ticket) => {
        const draft = drafts[ticket.id];
        if (!draft) return;

        const name = draft.name.trim();
        const description = draft.description.trim();
        if (!name || !description) {
            alert('Tickets need both a name and a description.');
            return;
        }

        setSavingId(ticket.id);
        let { error } = await supabase
            .from('tickets')
            .update({ name, description })
            .eq('id', ticket.id);

        if (error) {
            alert('Error updating ticket: ' + error.message);
        } else {
            await refreshTickets();
        }
        setSavingId(null);
    };

    const handleDelete = async (ticketId: number) => {
        if (!confirm('Delete this ticket?')) return;

        const hasSession = await ensureSession();
        if (!hasSession) return;

        setDeletingId(ticketId);
        const { error } = await supabase
            .from('tickets')
            .delete()
            .eq('id', ticketId);

        if (error) {
            alert('Error deleting ticket: ' + error.message);
        } else {
            await refreshTickets();
        }
        setDeletingId(null);
    };

    const handleDraftChange = (id: number, field: 'name' | 'description', value: string) => {
        setDrafts((prev) => ({
            ...prev,
            [id]: { ...prev[id], [field]: value }
        }));
    };

    const handleAddToLineup = async (ticketId: number, movieId: number) => {
        const hasSession = await ensureSession();
        if (!hasSession) return;

        setLineupSaving(ticketId);
        const { error } = await supabase
            .from('ticket_items')
            .insert([{ ticket_id: ticketId, movie_id: movieId }]);

        if (error) {
            alert('Error adding to lineup: ' + error.message);
        } else {
            setAddSelection((prev) => ({ ...prev, [ticketId]: '' }));
            await refreshTickets();
        }
        setLineupSaving(null);
    };

    const handleRemoveFromLineup = async (ticketId: number, movieId: number) => {
        const hasSession = await ensureSession();
        if (!hasSession) return;

        setLineupSaving(ticketId);
        const { error } = await supabase
            .from('ticket_items')
            .delete()
            .eq('ticket_id', ticketId)
            .eq('movie_id', movieId);

        if (error) {
            alert('Error removing from lineup: ' + error.message);
        } else {
            await refreshTickets();
        }
        setLineupSaving(null);
    };

    const availableOptions = (ticketId: number) =>
        availableMovies.filter((movie) => !(lineups[ticketId] || []).includes(movie.id));

    return (
        <section className="admin-card">
            <div className="admin-card__header">
                <div>
                    <p className="admin-eyebrow">Tickets</p>
                    <h3 className="admin-section-title">Curated Collections</h3>
                    <p className="muted-text">Pair movies and shows into ticket-worthy experiences.</p>
                </div>
            </div>

            <form className="admin-form" onSubmit={handleCreate}>
                <label className="input-label" htmlFor="ticket-name">Ticket name</label>
                <input
                    id="ticket-name"
                    type="text"
                    value={newTicket.name}
                    onChange={(e) => setNewTicket((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="A great Sci-Fi experience"
                    className="admin-input"
                />
                <label className="input-label" htmlFor="ticket-description">Description / lineup</label>
                <textarea
                    id="ticket-description"
                    value={newTicket.description}
                    onChange={(e) => setNewTicket((prev) => ({ ...prev, description: e.target.value }))}
                    placeholder="Dune & Dune 2"
                    className="admin-input admin-textarea"
                />

                <button
                    type="submit"
                    className="admin-btn admin-btn-primary"
                    disabled={creating}
                >
                    {creating ? 'Creating...' : 'Create ticket'}
                </button>
            </form>

            <div className="ticket-list">
                {ticketsLoading ? (
                    <p className="muted-text">Loading tickets...</p>
                ) : tickets.length === 0 ? (
                    <p className="muted-text">No tickets yet. Create your first combo above.</p>
                ) : (
                    tickets.map((ticket) => (
                        <div key={ticket.id} className="ticket-row">
                            <div className="ticket-row__fields">
                                <label className="input-label">Name</label>
                                <input
                                    type="text"
                                    className="admin-input admin-input--compact"
                                    value={drafts[ticket.id]?.name ?? ''}
                                    onChange={(e) => handleDraftChange(ticket.id, 'name', e.target.value)}
                                />
                                <label className="input-label">Description</label>
                                <textarea
                                    className="admin-input admin-textarea"
                                    value={drafts[ticket.id]?.description ?? ''}
                                    onChange={(e) => handleDraftChange(ticket.id, 'description', e.target.value)}
                                />
                            </div>
                            <div className="ticket-row__actions">
                                <button
                                    type="button"
                                    className="admin-btn admin-btn-secondary"
                                    disabled={savingId === ticket.id}
                                    onClick={() => handleUpdate(ticket)}
                                >
                                    {savingId === ticket.id ? 'Saving...' : 'Save'}
                                </button>
                                <button
                                    type="button"
                                    className="admin-btn admin-btn-ghost admin-btn-ghost--danger"
                                    disabled={deletingId === ticket.id}
                                    onClick={() => handleDelete(ticket.id)}
                                >
                                    {deletingId === ticket.id ? 'Removing...' : 'Delete'}
                                </button>
                                <div className="ticket-lineup">
                                    <label className="input-label">Line-up</label>
                                    <div className="ticket-lineup__chips">
                                        {(ticket.lineup || []).length === 0 && (
                                            <span className="muted-text">No titles added yet.</span>
                                        )}
                                        {(ticket.lineup || []).map((movie) => (
                                            <span key={movie.id} className="ticket-chip">
                                                {movie.title} <span className="muted-text">({movie.type === 'movie' ? 'Movie' : 'TV'}, {movie.year})</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveFromLineup(ticket.id, movie.id)}
                                                    className="pill-action"
                                                    disabled={lineupSaving === ticket.id}
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="ticket-lineup__add">
                                        <select
                                            className="admin-input admin-input--compact"
                                            value={addSelection[ticket.id] ?? ''}
                                            onChange={(e) => setAddSelection((prev) => ({
                                                ...prev,
                                                [ticket.id]: e.target.value ? Number(e.target.value) : ''
                                            }))}
                                        >
                                            <option value="">Add a title...</option>
                                            {availableOptions(ticket.id).map((movie) => (
                                                <option key={movie.id} value={movie.id}>
                                                    {movie.title} ({movie.type === 'movie' ? 'Movie' : 'TV'})
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            className="admin-btn admin-btn-primary admin-btn-compact"
                                            disabled={!addSelection[ticket.id] || lineupSaving === ticket.id}
                                            onClick={() => {
                                                const selected = addSelection[ticket.id];
                                                if (typeof selected === 'number') {
                                                    handleAddToLineup(ticket.id, selected);
                                                }
                                            }}
                                        >
                                            {lineupSaving === ticket.id ? 'Updating...' : 'Add to ticket'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </section>
    );
};

export default TicketManager;
