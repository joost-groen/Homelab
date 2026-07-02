import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { Movie } from '../components/MovieCard';
import { supabase } from '../lib/supabase';
import type { Ticket } from '../types/ticket';

type TicketRow = {
    id: number;
    name: string;
    description?: string | null;
    created_at?: string;
    poster_url?: string | null;
    poster_movie_id?: number | null;
};



const mapTickets = (ticketRows: TicketRow[], groupedLineups?: Record<number, Movie[]>): Ticket[] => {
    return ticketRows.map((ticket) => {
        return {
            id: ticket.id,
            name: ticket.name,
            description: ticket.description || '',
            created_at: ticket.created_at,
            poster_url: ticket.poster_url ?? null,
            poster_movie_id: ticket.poster_movie_id ?? null,
            lineup: groupedLineups?.[ticket.id] || []
        };
    });
};

interface MovieContextType {
    movies: Movie[];
    loading: boolean;
    genres: string[];
    tickets: Ticket[];
    ticketsLoading: boolean;
    refreshMovies: () => Promise<void>;
    refreshGenres: () => Promise<void>;
    refreshTickets: () => Promise<void>;
}

const MovieContext = createContext<MovieContextType | undefined>(undefined);

export const MovieProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [genres, setGenres] = useState<string[]>([]);
    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [ticketsLoading, setTicketsLoading] = useState(true);

    useEffect(() => {
        fetchMovies();
        fetchGenres();
        fetchTickets();
    }, []);

    const fetchMovies = async () => {
        try {
            const { data, error } = await supabase
                .from('movies')
                .select('*');

            if (error) {
                console.error('Error fetching movies:', error);
            } else {
                if (data && data.length > 0) {
                    setMovies(data);
                } else {
                    // Fallback to initial movies if DB is empty (optional, for demo purposes)
                    // setMovies(INITIAL_MOVIES);
                }
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchTickets = async () => {
        try {
            setTicketsLoading(true);
            const richQuery = supabase
                .from('tickets')
                .select(`
                    id, name, description, created_at,
                    poster_url, poster_movie_id
                `)
                .order('id', { ascending: false });

            let { data: ticketData, error: ticketError } = await richQuery;

            if (ticketError) {
                // Fallback for schemas missing poster columns
                const fallback = await supabase
                    .from('tickets')
                    .select('id, name, description, created_at')
                    .order('id', { ascending: false });
                ticketData = fallback.data as any[];
                ticketError = fallback.error;
            }

            const { data: itemData, error: itemError } = await supabase
                .from('ticket_items')
                .select('ticket_id, movie:movies(*)');

            if (ticketError) {
                console.error('Error fetching tickets:', ticketError);
            } else if (itemError) {
                console.error('Error fetching ticket items:', itemError);
                const normalizedTickets = mapTickets((ticketData || []) as TicketRow[]);
                setTickets(normalizedTickets);
            } else if (ticketData) {
                const ticketItems = (itemData ?? []) as unknown as Array<{ ticket_id: number; movie: Movie | null }>;
                const grouped = ticketItems.reduce<Record<number, Movie[]>>((acc, item) => {
                    if (!item.movie) return acc;
                    acc[item.ticket_id] = acc[item.ticket_id] || [];
                    acc[item.ticket_id].push(item.movie);
                    return acc;
                }, {});

                const normalizedTickets = mapTickets((ticketData || []) as TicketRow[], grouped);
                setTickets(normalizedTickets);
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        } finally {
            setTicketsLoading(false);
        }
    };



    const fetchGenres = async () => {
        try {
            const { data, error } = await supabase
                .from('genres')
                .select('name')
                .order('name', { ascending: true });

            if (error) {
                console.error('Error fetching genres:', error);
            } else if (data) {
                setGenres(data.map((g) => g.name));
            }
        } catch (err) {
            console.error('Unexpected error:', err);
        }
    };

    return (
        <MovieContext.Provider
            value={{
                movies,
                loading,
                genres,
                tickets,
                ticketsLoading,
                refreshMovies: fetchMovies,
                refreshGenres: fetchGenres,
                refreshTickets: fetchTickets
            }}
        >
            {children}
        </MovieContext.Provider>
    );
};

export const useMovies = () => {
    const context = useContext(MovieContext);
    if (context === undefined) {
        throw new Error('useMovies must be used within a MovieProvider');
    }
    return context;
};
