import { useState, useEffect, useCallback } from 'react';
import { HomeScreenConfig } from '../types/music';
import { getHomeConfig } from '../services/home.service';
import { TRACKS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

const DEFAULT_HOME_CONFIG: HomeScreenConfig = {
  title: 'Music Production, Studio & Distribution for Independent Artists',
  subtitle: 'Featured releases & studio spotlight recorded live in Mumbai Studio A',
  heroImageUrl: null,
  // Sample track only in development; release builds fall back to the first real song.
  featuredSong: USE_SAMPLE_FALLBACK ? TRACKS[0] : null,
  primaryButtonText: 'Stream Master',
  secondaryButtonText: 'View Album',
  secondaryRoute: 'album-detail',
};

export const useHomeConfig = () => {
  const [homeConfig, setHomeConfig] = useState<HomeScreenConfig>(DEFAULT_HOME_CONFIG);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getHomeConfig();
      setHomeConfig({
        ...data,
        featuredSong: data.featuredSong || DEFAULT_HOME_CONFIG.featuredSong,
      });
    } catch (err: any) {
      if (__DEV__) console.warn('useHomeConfig error (using defaults):', err?.message || err);
      setError(err?.message || 'Failed to load home top section config.');
      setHomeConfig(DEFAULT_HOME_CONFIG);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  return {
    homeConfig,
    loading,
    error,
    refetch: fetchConfig,
  };
};

export default useHomeConfig;
