import { useState, useEffect, useCallback } from 'react';
import { HomeScreenConfig } from '../types/music';
import { getHomeConfig } from '../services/home.service';
// import { TRACKS } from '../data/mockCatalog';

const DEFAULT_HOME_CONFIG: HomeScreenConfig = {
  title: 'Music Production, Studio & Distribution for Independent Artists',
  subtitle: 'Featured releases & studio spotlight recorded live in Mumbai Studio A',
  heroImageUrl: null,
  featuredSong: null,
  primaryButtonText: 'Stream Master',
  secondaryButtonText: 'View LP',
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
      setHomeConfig(data);
    } catch (err: any) {
      console.warn('useHomeConfig error:', err?.message || err);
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
