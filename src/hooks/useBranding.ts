import { useState, useEffect, useCallback } from 'react';
import { AppBranding } from '../types/music';
import { getBranding } from '../services/branding.service';

const DEFAULT_BRANDING: AppBranding = {
  siteName: 'Divine Melodies',
  tagline: 'Music Production, Studio & Distribution',
  siteDescription: 'Spiritual, Sufi and Devotional Studio Productions',
  logoUrl: null,
  faviconUrl: null,
  contactEmail: 'contact@divinemelodies.com',
  contactPhone: '+91 22 2640 8891',
  contactAddress: 'Studio A, Bandra West, Mumbai',
};

export const useBranding = () => {
  const [branding, setBranding] = useState<AppBranding>(DEFAULT_BRANDING);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBrandingData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getBranding();
      setBranding(data);
    } catch (err: any) {
      if (__DEV__) console.warn('useBranding error (using fallback):', err?.message || err);
      setError(err?.message || 'Failed to load branding.');
      // Keep DEFAULT_BRANDING as fallback
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBrandingData();
  }, [fetchBrandingData]);

  return {
    branding,
    loading,
    error,
    refetch: fetchBrandingData,
  };
};

export default useBranding;
