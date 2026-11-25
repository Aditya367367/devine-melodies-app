import { useState, useEffect, useCallback } from 'react';
import { Track } from '../types/music';
import { getSongs, SongFilterParams } from '../services/songs.service';
// import { TRACKS } from '../data/mockCatalog';

export const useSongs = (params?: SongFilterParams) => {
  const [songs, setSongs] = useState<Track[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSongsData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSongs(params);
      if (data.results) {
        setSongs(data.results);
        setTotalCount(data.count);
        setTotalPages(data.totalPages);
      } else {
        setSongs([]);
        setTotalCount(0);
      }
    } catch (err: any) {
      console.warn('useSongs error:', err?.message || err);
      setError(err?.message || 'Failed to load songs.');
      setSongs([]);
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
