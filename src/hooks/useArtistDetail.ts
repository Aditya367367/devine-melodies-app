import { useState, useEffect, useCallback } from 'react';
import { Artist } from '../types/music';
import { getArtistBySlug } from '../services/artists.service';
// import { ARTISTS } from '../data/mockCatalog';

export const useArtistDetail = (slug?: string) => {
  const [artist, setArtist] = useState<Artist | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(slug));
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async () => {
    if (!slug) return;
    try {
      setLoading(true);
      setError(null);
      const data = await getArtistBySlug(slug);
      setArtist(data);
    } catch (err: any) {
      console.warn(`useArtistDetail error for ${slug}:`, err?.message || err);
      setError(err?.message || 'Failed to load artist details.');
      setArtist(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  return {
    artist,
    loading,
    error,
    refetch: fetchDetail,
  };
};

export default useArtistDetail;
