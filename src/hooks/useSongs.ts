import { useState, useEffect, useCallback, useRef } from 'react';
import { Track } from '../types/music';
import { getSongs, SongFilterParams } from '../services/songs.service';
import { TRACKS } from '../data/mockCatalog';

export const useSongs = (params?: SongFilterParams) => {
  const [songs, setSongs] = useState<Track[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const isInitialLoad = useRef(true);

  const fetchSongsData = useCallback(async (page: number = 1, append: boolean = false) => {
    try {
      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }
      setError(null);
      const data = await getSongs({ ...params, page });
      if (data.results && data.results.length > 0) {
        if (append) {
          setSongs(prev => [...prev, ...data.results]);
        } else {
          setSongs(data.results);
        }
        setTotalCount(data.count);
        setTotalPages(data.totalPages);
        setCurrentPage(data.currentPage);
      } else if (!append) {
        // Fallback filter locally
        let filtered = [...TRACKS];
        if (params?.genre && params.genre !== 'All') {
          filtered = filtered.filter(s => s.genre?.toLowerCase() === params.genre!.toLowerCase());
        }
        if (params?.search) {
          const q = params.search.toLowerCase();
          filtered = filtered.filter(s =>
            s.title.toLowerCase().includes(q) ||
            s.artistDisplay.toLowerCase().includes(q) ||
            s.albumTitle.toLowerCase().includes(q)
          );
        }
        if (params?.language && params.language.toLowerCase() !== 'all') {
          filtered = filtered.filter(s => s.language.toLowerCase() === params.language!.toLowerCase());
        }
        if (params?.artist && params.artist.toLowerCase() !== 'all') {
          const artistParam = params.artist.toLowerCase();
          const artistNameFromSlug = artistParam.replace(/-/g, ' ');
          filtered = filtered.filter(s =>
            s.artists.some(artist => artist.slug.toLowerCase() === artistParam) ||
            s.artistDisplay.toLowerCase().includes(artistParam) ||
            s.artistDisplay.toLowerCase().includes(artistNameFromSlug)
          );
        }
        if (params?.album && params.album.toLowerCase() !== 'all') {
          const albumParam = params.album.toLowerCase();
          filtered = filtered.filter(s =>
            s.albumSlug.toLowerCase() === albumParam ||
            s.albumTitle.toLowerCase() === albumParam
          );
        }
        setSongs(filtered);
        setTotalCount(filtered.length);
      }
    } catch (err: any) {
      console.warn('useSongs error (using mock fallback):', err?.message || err);
      setError(err?.message || 'Failed to load songs.');
      if (!append) {
        setSongs(TRACKS);
        setTotalCount(TRACKS.length);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
      isInitialLoad.current = false;
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    isInitialLoad.current = true;
    fetchSongsData(1, false);
  }, [fetchSongsData]);

  const loadMore = useCallback(() => {
    if (!loadingMore && currentPage < totalPages) {
      fetchSongsData(currentPage + 1, true);
    }
  }, [loadingMore, currentPage, totalPages, fetchSongsData]);

  return {
    songs,
    totalCount,
    totalPages,
    currentPage,
    loading,
    loadingMore,
    error,
    loadMore,
    refetch: () => fetchSongsData(1, false),
  };
};

export default useSongs;
