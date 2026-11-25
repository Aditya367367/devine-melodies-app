import { useState, useEffect, useCallback } from 'react';
import { Album } from '../types/music';
import { getAlbumBySlug } from '../services/albums.service';
// import { ALBUMS } from '../data/mockCatalog';

export const useAlbumDetail = (slug?: string) => {
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!slug) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getAlbumBySlug(slug);
      setAlbum(data);
    } catch (err: any) {
      console.warn(`useAlbumDetail error for ${slug}:`, err?.message || err);
      setError(err?.message || 'Failed to load album details.');
      setAlbum(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    album,
    loading,
    error,
    refetch: fetchDetail,
  };
};

export default useAlbumDetail;
