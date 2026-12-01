import { useState, useEffect, useCallback } from 'react';
import { Artist } from '../types/music';
import { getArtistBySlug } from '../services/artists.service';
import { ARTISTS } from '../data/mockCatalog';

export const useArtistDetail = (slug?: string) => {
  const fallbackArtist = ARTISTS.find((a) => a.slug === slug) || ARTISTS[0];
  const [artist, setArtist] = useState<Artist>(fallbackArtist);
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
      console.warn(`useArtistDetail error for ${slug} (using fallback):`, err?.message || err);
      setError(err?.message || 'Failed to load artist details.');
      const local = ARTISTS.find((a) => a.slug === slug) || ARTISTS[0];
      setArtist(local);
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
