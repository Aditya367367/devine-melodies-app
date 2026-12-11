import { useState, useEffect, useCallback } from 'react';
import { Album } from '../types/music';
import { getAlbumBySlug } from '../services/albums.service';
import { ALBUMS } from '../data/mockCatalog';
import { USE_SAMPLE_FALLBACK } from '../config/env';

// Development only: a sample entry with the same slug. Never substitute a different album.
const sampleAlbum = (slug?: string): Album | null =>
  (USE_SAMPLE_FALLBACK && slug ? ALBUMS.find((a) => a.slug === slug) ?? null : null);

export const useAlbumDetail = (slug?: string) => {
  // null until loaded: screens keep showing the album they were opened with.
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
      if (__DEV__) console.warn(`useAlbumDetail error for ${slug}:`, err?.message || err);
      setError(err?.message || 'Failed to load album details.');
      setAlbum(sampleAlbum(slug));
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
