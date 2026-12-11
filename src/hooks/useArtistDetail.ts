import { useState, useEffect, useCallback } from 'react';
import { Artist } from '../types/music';
import { getArtistBySlug } from '../services/artists.service';
import { ARTISTS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

// Development only: a sample entry with the same slug. Never substitute a different artist.
const sampleArtist = (slug?: string): Artist | null =>
  (USE_SAMPLE_FALLBACK && slug ? ARTISTS.find((a) => a.slug === slug) ?? null : null);

export const useArtistDetail = (slug?: string) => {
  // null until loaded: screens keep showing the artist they were opened with.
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
      if (__DEV__) console.warn(`useArtistDetail error for ${slug}:`, err?.message || err);
      setError(err?.message || 'Failed to load artist details.');
      setArtist(sampleArtist(slug));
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
