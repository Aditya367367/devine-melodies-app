import { useState, useEffect, useCallback } from 'react';
import { Album } from '../types/music';
import { getAlbums, AlbumFilterParams } from '../services/albums.service';
import { ALBUMS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

export const useAlbums = (params?: AlbumFilterParams) => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlbumsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAlbums(params);
      const results = data.results ?? [];
      setAlbums(results);
      setTotalCount(data.count ?? results.length);
    } catch (err: any) {
      setError(err?.message || 'Failed to load albums.');
      if (__DEV__) console.warn('useAlbums error (sample fallback in dev):', err?.message || err);
      const fallback = USE_SAMPLE_FALLBACK ? ALBUMS : [];
      setAlbums(fallback);
      setTotalCount(fallback.length);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchAlbumsData();
  }, [fetchAlbumsData]);

  return {
    albums,
    totalCount,
    loading,
    error,
    refetch: fetchAlbumsData,
  };
};

export default useAlbums;
