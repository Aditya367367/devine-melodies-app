import { useState, useEffect, useCallback } from 'react';
import { Track } from '../types/music';
import { getTrendingSongs } from '../services/songs.service';
import { TRACKS } from '../data/mockCatalog';

export const useTrendingSongs = () => {
  const [trendingSongs, setTrendingSongs] = useState<Track[]>(() =>
    TRACKS.filter((t) => t.isTrending !== false)
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const results = await getTrendingSongs();
      if (results && results.length > 0) {
        setTrendingSongs(results);
      } else {
        setTrendingSongs(TRACKS.filter((t) => t.isTrending !== false));
      }
    } catch (err: any) {
      console.warn('useTrendingSongs error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load trending songs.');
      setTrendingSongs(TRACKS.filter((t) => t.isTrending !== false));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  return {
    trendingSongs,
    loading,
    error,
    refetch: fetchTrending,
  };
};

export default useTrendingSongs;
