import { useState, useEffect, useCallback } from 'react';
import { Artist } from '../types/music';
import { getArtists, ArtistFilterParams } from '../services/artists.service';
import { ARTISTS } from '../data/mockCatalog';

export const useArtists = (params?: ArtistFilterParams) => {
  const [artists, setArtists] = useState<Artist[]>(ARTISTS);
  const [totalCount, setTotalCount] = useState<number>(ARTISTS.length);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchArtistsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getArtists(params);
      if (data.results && data.results.length > 0) {
        setArtists(data.results);
        setTotalCount(data.count);
      } else {
        setArtists(ARTISTS);
      }
    } catch (err: any) {
      console.warn('useArtists error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load artists.');
      setArtists(ARTISTS);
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
