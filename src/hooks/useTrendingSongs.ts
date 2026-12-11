import { useState, useEffect, useCallback } from 'react';
import { Track } from '../types/music';
import { getTrendingSongs } from '../services/songs.service';
import { TRACKS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

const sampleTrending = () => (USE_SAMPLE_FALLBACK ? TRACKS.filter((t) => t.isTrending !== false) : []);

export const useTrendingSongs = () => {
  const [trendingSongs, setTrendingSongs] = useState<Track[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrending = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const results = await getTrendingSongs();
      setTrendingSongs(results ?? []);
    } catch (err: any) {
      if (__DEV__) console.warn('useTrendingSongs error (sample fallback in dev):', err?.message || err);
      setError(err?.message || 'Failed to load trending songs.');
      setTrendingSongs(sampleTrending());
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
