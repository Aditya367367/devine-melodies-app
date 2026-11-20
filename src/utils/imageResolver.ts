import { ImageSourcePropType } from 'react-native';

const LOCAL_IMAGES: Record<string, any> = {
  '/src/assets/images/album_sacred_resonance_1795070598832.jpg': require('../../assets/images/album_sacred_resonance_1795070598832.jpg'),
  '/src/assets/images/album_ethereal_echoes_1795070591358.jpg': require('../../assets/images/album_ethereal_echoes_1795070591358.jpg'),
  '/src/assets/images/album_sufi_horizons_1795070591961.jpg': require('../../assets/images/album_sufi_horizons_1795070591961.jpg'),
  '/src/assets/images/artist_aria_vox_1795070591904.jpg': require('../../assets/images/artist_aria_vox_1795070591904.jpg'),
  '/src/assets/images/artist_satyam_composer_1795070592296.jpg': require('../../assets/images/artist_satyam_composer_1795070592296.jpg'),
  '/src/assets/images/cinema_studio_sessions_1795070592290.jpg': require('../../assets/images/cinema_studio_sessions_1795070592290.jpg'),
};

const DEFAULT_COVER = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80';

export function resolveImage(pathOrUrl?: string): ImageSourcePropType {
  if (!pathOrUrl) {
    return { uri: DEFAULT_COVER };
  }
  if (LOCAL_IMAGES[pathOrUrl]) {
    return LOCAL_IMAGES[pathOrUrl];
  }
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return { uri: pathOrUrl };
  }
  return { uri: DEFAULT_COVER };
}
