import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  Modal,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { TRACKS, ALBUMS, ARTISTS } from './src/data/mockCatalog';
import { ScreenRoute, Track } from './src/types/music';
import { nativeAudio } from './src/utils/nativeAudio';

import { BottomNavBar } from './src/components/BottomNavBar';
import { FloatingMiniPlayer } from './src/components/FloatingMiniPlayer';

import { HomeScreen } from './src/screens/HomeScreen';
import { SongsExplorerScreen } from './src/screens/SongsExplorerScreen';
import { AlbumsDirectoryScreen } from './src/screens/AlbumsDirectoryScreen';
import { AlbumDetailScreen } from './src/screens/AlbumDetailScreen';
import { ArtistsDirectoryScreen } from './src/screens/ArtistsDirectoryScreen';
import { ArtistProfileScreen } from './src/screens/ArtistProfileScreen';
import { CatalogueScreen } from './src/screens/CatalogueScreen';
import { NowPlayingScreen } from './src/screens/NowPlayingScreen';

export default function App() {
  const [route, setRoute] = useState<ScreenRoute>('home');
  const [slug, setSlug] = useState<string | undefined>(undefined);
  const [history, setHistory] = useState<{ route: ScreenRoute; slug?: string }[]>([
    { route: 'home' },
  ]);

  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [miniPlayerVisible, setMiniPlayerVisible] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);

  // ─── Init audio + request notification permission on first mount ───
  useEffect(() => {
    nativeAudio.initAudioAndPermissions();
  }, []);

  // ─── Subscribe to playback status from the engine ─────────────────
  useEffect(() => {
    const unsub = nativeAudio.subscribe((status) => {
      setIsPlaying(status.isPlaying);
      setProgressPercent(status.progressPercent);
      setMiniPlayerVisible(nativeAudio.isMiniPlayerVisible);
    });
    return unsub;
  }, []);

  // ─── Android hardware back button ────────────────────────────────
  useEffect(() => {
    const onBack = () => {
      if (isNowPlayingOpen) { setIsNowPlayingOpen(false); return true; }
      if (history.length > 1) {
        const h = [...history]; h.pop();
        const prev = h[h.length - 1];
        setHistory(h); setRoute(prev.route); setSlug(prev.slug);
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [history, isNowPlayingOpen]);

  // ─── Navigation ──────────────────────────────────────────────────
  const handleNavigate = useCallback((r: ScreenRoute, s?: string) => {
    if (r === 'song-detail') { setIsNowPlayingOpen(true); return; }
    setHistory(prev => [...prev, { route: r, slug: s }]);
    setRoute(r); setSlug(s);
  }, []);

  const handleBack = useCallback(() => {
    if (history.length > 1) {
      const h = [...history]; h.pop();
      const prev = h[h.length - 1];
      setHistory(h); setRoute(prev.route); setSlug(prev.slug);
    } else {
      setRoute('home'); setSlug(undefined);
    }
  }, [history]);

  // ─── Playback handlers ──────────────────────────────────────────
  const handlePlayTrack = useCallback((track: Track) => {
    setCurrentTrack(track);
    nativeAudio.playTrack(track);
    setMiniPlayerVisible(true);
  }, []);

  const handleTogglePlay = useCallback(() => {
    nativeAudio.togglePlayPause();
  }, []);

  const handleNextTrack = useCallback(() => {
    const idx = TRACKS.findIndex(t => t.id === currentTrack.id);
    const next = shuffle
      ? TRACKS[Math.floor(Math.random() * TRACKS.length)]
      : TRACKS[(idx + 1) % TRACKS.length];
    handlePlayTrack(next);
  }, [currentTrack, shuffle, handlePlayTrack]);

  const handlePrevTrack = useCallback(() => {
    const idx = TRACKS.findIndex(t => t.id === currentTrack.id);
    handlePlayTrack(TRACKS[(idx - 1 + TRACKS.length) % TRACKS.length]);
  }, [currentTrack, handlePlayTrack]);

  const handleCloseMiniPlayer = useCallback(() => {
    nativeAudio.closeMiniPlayer();
    setMiniPlayerVisible(false);
  }, []);

  // ─── Screen router ──────────────────────────────────────────────
  const renderScreen = () => {
    switch (route) {
      case 'home':
        return (
          <HomeScreen
            tracks={TRACKS} albums={ALBUMS} artists={ARTISTS}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      case 'songs':
        return (
          <SongsExplorerScreen
            tracks={TRACKS} currentTrack={currentTrack}
            isPlaying={isPlaying} onPlayTrack={handlePlayTrack}
          />
        );
      case 'albums':
        return <AlbumsDirectoryScreen albums={ALBUMS} onNavigate={handleNavigate} />;
      case 'album-detail': {
        const album = ALBUMS.find(a => a.slug === slug) || ALBUMS[0];
        return (
          <AlbumDetailScreen
            album={album} allTracks={TRACKS}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'artists':
        return <ArtistsDirectoryScreen artists={ARTISTS} onNavigate={handleNavigate} />;
      case 'artist-detail': {
        const artist = ARTISTS.find(a => a.slug === slug) || ARTISTS[0];
        return (
          <ArtistProfileScreen
            artist={artist} allTracks={TRACKS}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'catalogue':
        return (
          <CatalogueScreen
            tracks={TRACKS} currentTrack={currentTrack}
            isPlaying={isPlaying} onPlayTrack={handlePlayTrack}
          />
        );
      default:
        return (
          <HomeScreen
            tracks={TRACKS} albums={ALBUMS} artists={ARTISTS}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar style="light" />

        <View style={styles.mainContent}>{renderScreen()}</View>

        {/* Spotify-style floating mini-player with close button */}
        {miniPlayerVisible && (
          <FloatingMiniPlayer
            track={currentTrack}
            isPlaying={isPlaying}
            progressPercent={progressPercent}
            onTogglePlay={handleTogglePlay}
            onNext={handleNextTrack}
            onExpand={() => setIsNowPlayingOpen(true)}
            onClose={handleCloseMiniPlayer}
          />
        )}

        {/* Bottom nav with playing indicator dot */}
        <BottomNavBar
          activeRoute={route}
          isPlaying={isPlaying}
          onNavigate={handleNavigate}
        />

        {/* Full-screen Now Playing modal */}
        <Modal
          visible={isNowPlayingOpen}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={() => setIsNowPlayingOpen(false)}
        >
          <SafeAreaView style={styles.modalSafeArea} edges={['top', 'bottom']}>
            <StatusBar style="light" />
            <NowPlayingScreen
              track={currentTrack}
              isPlaying={isPlaying}
              progressPercent={progressPercent}
              shuffle={shuffle} repeat={repeat}
              onClose={() => setIsNowPlayingOpen(false)}
              onTogglePlay={handleTogglePlay}
              onSeek={(pct) => nativeAudio.seekTo(pct)}
              onPrev={handlePrevTrack}
              onNext={handleNextTrack}
              onToggleShuffle={() => setShuffle(s => !s)}
              onToggleRepeat={() => setRepeat(r => !r)}
              onNavigate={(r, s) => { setIsNowPlayingOpen(false); handleNavigate(r, s); }}
            />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0B0B0E' },
  mainContent: { flex: 1 },
  modalSafeArea: { flex: 1, backgroundColor: '#0B0B0E' },
});
