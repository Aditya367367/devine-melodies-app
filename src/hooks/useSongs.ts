import { useState, useEffect, useCallback } from 'react';
import { Track } from '../types/music';
import { getSongs, SongFilterParams } from '../services/songs.service';
import { TRACKS } from '../data/mockCatalog';

export const useSongs = (params?: SongFilterParams) => {
  const [songs, setSongs] = useState<Track[]>(TRACKS);
  const [totalCount, setTotalCount] = useState<number>(TRACKS.length);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSongsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSongs(params);
      if (data.results && data.results.length > 0) {
        setSongs(data.results);
        setTotalCount(data.count);
        setTotalPages(data.totalPages);
      } else {
        // Fallback filter locally if backend returned empty results
        let filtered = [...TRACKS];
        if (params?.genre && params.genre !== 'All') {
          filtered = filtered.filter(s => s.genre.toLowerCase() === params.genre!.toLowerCase());
        }
        if (params?.search) {
          const q = params.search.toLowerCase();
          filtered = filtered.filter(s =>
            s.title.toLowerCase().includes(q) ||
            s.artistDisplay.toLowerCase().includes(q) ||
            s.albumTitle.toLowerCase().includes(q)
          );
        }
        setSongs(filtered);
        setTotalCount(filtered.length);
      }
    } catch (err: any) {
      console.warn('useSongs error (using mock fallback):', err?.message || err);
      setError(err?.message || 'Failed to load songs.');
      setSongs(TRACKS);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchSongsData();
  }, [fetchSongsData]);

  return {
    songs,
    totalCount,
    totalPages,
    loading,
    error,
    refetch: fetchSongsData,
  };
};

export default useSongs;
