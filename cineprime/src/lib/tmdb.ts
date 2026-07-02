const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

export interface TMDBResult {
    id: number;
    title?: string;
    name?: string;
    release_date?: string;
    first_air_date?: string;
    poster_path: string | null;
    backdrop_path: string | null;
    overview: string;
    vote_average: number;
    genre_ids: number[];
    media_type: 'movie' | 'tv';
}

export const searchTMDB = async (query: string): Promise<TMDBResult[]> => {
    if (!TMDB_API_KEY) {
        console.error('Missing TMDB API Key');
        return [];
    }

    try {
        const response = await fetch(
            `${BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error searching TMDB:', error);
        return [];
    }
};

export const getTMDBImageUrl = (path: string | null) => {
    return path ? `${IMAGE_BASE_URL}${path}` : null;
};

export interface TMDBCollectionResult {
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
}

export const searchTMDBCollections = async (query: string): Promise<TMDBCollectionResult[]> => {
    if (!TMDB_API_KEY) {
        console.error('Missing TMDB API Key');
        return [];
    }
    try {
        const response = await fetch(
            `${BASE_URL}/search/collection?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`
        );
        const data = await response.json();
        return data.results || [];
    } catch (error) {
        console.error('Error searching TMDB collections:', error);
        return [];
    }
};
