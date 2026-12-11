import { useState, useEffect, useCallback } from 'react';
import { getLanguages, LanguageItem, LanguageFilterParams } from '../services/languages.service';

const FALLBACK_LANGUAGES: LanguageItem[] = [
  { id: 1, name: 'Hindi', slug: 'hindi', code: 'hi', songCount: 0, order: 1 },
  { id: 2, name: 'Punjabi', slug: 'punjabi', code: 'pa', songCount: 0, order: 2 },
  { id: 3, name: 'Sanskrit', slug: 'sanskrit', code: 'sa', songCount: 0, order: 3 },
  { id: 4, name: 'English', slug: 'english', code: 'en', songCount: 0, order: 4 },
  { id: 5, name: 'Instrumental', slug: 'instrumental', code: 'inst', songCount: 0, order: 5 },
];

export const useLanguages = (params?: LanguageFilterParams) => {
  const [languages, setLanguages] = useState<LanguageItem[]>(FALLBACK_LANGUAGES);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getLanguages(params);
      if (data.results && data.results.length > 0) {
        setLanguages(data.results);
      } else {
        setLanguages(FALLBACK_LANGUAGES);
      }
    } catch (err: any) {
      if (__DEV__) console.warn('useLanguages error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load languages.');
      setLanguages(FALLBACK_LANGUAGES);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(params)]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { languages, loading, error, refetch: fetchData };
};

export default useLanguages;
