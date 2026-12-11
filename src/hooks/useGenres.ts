import { useState, useEffect, useCallback } from 'react';
import { GenreItem } from '../types/music';
import { getGenres, GenreFilterParams } from '../services/genres.service';

const FALLBACK_GENRES: GenreItem[] = [
  { id: 1, name: 'Sufi Fusion', slug: 'sufi-fusion', description: '', songCount: 2, order: 1 },
  { id: 2, name: 'Sufi', slug: 'sufi', description: '', songCount: 1, order: 2 },
  { id: 3, name: 'Devotional', slug: 'devotional', description: '', songCount: 1, order: 3 },
  { id: 4, name: 'Ambient Raga', slug: 'ambient-raga', description: '', songCount: 1, order: 4 },
  { id: 5, name: 'Meditative', slug: 'meditative', description: '', songCount: 0, order: 5 },
  { id: 6, name: 'Cinematic', slug: 'cinematic', description: '', songCount: 0, order: 6 },
];

export const useGenres = (params?: GenreFilterParams) => {
  const [genres, setGenres] = useState<GenreItem[]>(FALLBACK_GENRES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGenresData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getGenres(params);
      if (data.results && data.results.length > 0) {
        setGenres(data.results);
      } else {
        setGenres(FALLBACK_GENRES);
      }
    } catch (err: any) {
      if (__DEV__) console.warn('useGenres error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load genres.');
      setGenres(FALLBACK_GENRES);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchGenresData();
  }, [fetchGenresData]);

  return {
    genres,
    loading,
    error,
    refetch: fetchGenresData,
  };
};

export default useGenres;
