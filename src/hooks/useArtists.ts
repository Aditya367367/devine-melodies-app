import { useState, useEffect, useCallback } from 'react';
import { Artist } from '../types/music';
import { getArtists, ArtistFilterParams } from '../services/artists.service';
import { ARTISTS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

export const useArtists = (params?: ArtistFilterParams) => {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArtistsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getArtists(params);
      const results = data.results ?? [];
      setArtists(results);
      setTotalCount(data.count ?? results.length);
    } catch (err: any) {
      setError(err?.message || 'Failed to load artists.');
      if (__DEV__) console.warn('useArtists error (sample fallback in dev):', err?.message || err);
      const fallback = USE_SAMPLE_FALLBACK ? ARTISTS : [];
      setArtists(fallback);
      setTotalCount(fallback.length);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchArtistsData();
  }, [fetchArtistsData]);

  return {
    artists,
    totalCount,
    loading,
    error,
    refetch: fetchArtistsData,
  };
};

export default useArtists;
