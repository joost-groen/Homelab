import type { Movie } from '../components/MovieCard';

export interface Ticket {
    id: number;
    name: string;
    description: string;
    created_at?: string;
    lineup?: Movie[];
    poster_url?: string | null;
    poster_movie_id?: number | null;
}
