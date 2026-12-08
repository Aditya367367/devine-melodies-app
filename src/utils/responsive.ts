import { useWindowDimensions } from 'react-native';

export const MAX_APP_WIDTH = 960;

export interface ResponsiveLayout {
  windowWidth: number;
  windowHeight: number;
  contentWidth: number;
  isCompactMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

/**
 * Provides responsive breakpoints and bounded content width across mobile, tablet, and web.
 */
export const useResponsiveLayout = (): ResponsiveLayout => {
  const { width, height } = useWindowDimensions();
  const contentWidth = Math.min(width, MAX_APP_WIDTH);

  return {
    windowWidth: width,
    windowHeight: height,
    contentWidth,
    isCompactMobile: width < 375,
    isTablet: width >= 640,
    isDesktop: width >= 960,
  };
};
