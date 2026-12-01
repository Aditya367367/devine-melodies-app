import { useState, useEffect, useCallback } from 'react';
import { Album } from '../types/music';
import { getAlbums, AlbumFilterParams } from '../services/albums.service';
import { ALBUMS } from '../data/mockCatalog';

export const useAlbums = (params?: AlbumFilterParams) => {
  const [albums, setAlbums] = useState<Album[]>(ALBUMS);
  const [totalCount, setTotalCount] = useState<number>(ALBUMS.length);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlbumsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAlbums(params);
      if (data.results && data.results.length > 0) {
        setAlbums(data.results);
        setTotalCount(data.count);
      } else {
        setAlbums(ALBUMS);
      }
    } catch (err: any) {
      console.warn('useAlbums error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load albums.');
      setAlbums(ALBUMS);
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
