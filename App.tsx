import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  Modal,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView, initialWindowMetrics } from 'react-native-safe-area-context';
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
import { NowPlayingScreen } from './src/screens/NowPlayingScreen';
import { PrivacyPolicyScreen } from './src/screens/PrivacyPolicyScreen';
import { useSongs, useAlbums, useArtists } from './src/hooks';

export default function App() {
  const { songs: catalogSongs } = useSongs();
  const { albums: catalogAlbums, loading: albumsLoading } = useAlbums();
  const { artists: catalogArtists, loading: artistsLoading } = useArtists();

  const allSongs = (catalogSongs && catalogSongs.length > 0) ? catalogSongs : TRACKS;
  const allAlbums = (catalogAlbums && catalogAlbums.length > 0) ? catalogAlbums : ALBUMS;
  const allArtists = (catalogArtists && catalogArtists.length > 0) ? catalogArtists : ARTISTS;

  const [route, setRoute] = useState<ScreenRoute>('home');
  const [slug, setSlug] = useState<string | undefined>(undefined);
  const [history, setHistory] = useState<{ route: ScreenRoute; slug?: string }[]>([
    { route: 'home' },
  ]);

  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressSeconds, setProgressSeconds] = useState(0);
  const [miniPlayerVisible, setMiniPlayerVisible] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);

  // ─── Prepare native audio for background playback ────────────────
  useEffect(() => {
    nativeAudio.initialize();
  }, []);

  // ─── Subscribe to playback status from the engine ─────────────────
  useEffect(() => {
    const unsub = nativeAudio.subscribe((status) => {
      setIsPlaying(status.isPlaying);
      setProgressPercent(status.progressPercent);
      setProgressSeconds(Math.floor(status.positionMillis / 1000));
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
    setProgressSeconds(0);
  }, []);

  const handleTogglePlay = useCallback(() => {
    nativeAudio.togglePlayPause();
  }, []);

  const handleNextTrack = useCallback(() => {
    const list = allSongs.length > 0 ? allSongs : TRACKS;
    const idx = list.findIndex(t => t.id === currentTrack.id);
    const next = shuffle
      ? list[Math.floor(Math.random() * list.length)]
      : list[(idx + 1) % list.length];
    handlePlayTrack(next);
  }, [currentTrack, shuffle, handlePlayTrack, allSongs]);

  const handlePrevTrack = useCallback(() => {
    const list = allSongs.length > 0 ? allSongs : TRACKS;
    const idx = list.findIndex(t => t.id === currentTrack.id);
    handlePlayTrack(list[(idx - 1 + list.length) % list.length]);
  }, [currentTrack, handlePlayTrack, allSongs]);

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
            tracks={allSongs} albums={allAlbums} artists={allArtists}
            albumsLoading={albumsLoading} artistsLoading={artistsLoading}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      case 'songs':
        return (
          <SongsExplorerScreen
            tracks={allSongs} currentTrack={currentTrack}
            isPlaying={isPlaying} onPlayTrack={handlePlayTrack}
          />
        );
      case 'albums':
    return <AlbumsDirectoryScreen albums={allAlbums} loading={albumsLoading} onNavigate={handleNavigate} />;
      case 'album-detail': {
        const album = allAlbums.find(a => a.slug === slug) || allAlbums[0] || ALBUMS[0];
        return (
          <AlbumDetailScreen
            album={album} allTracks={allSongs}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'artists':
        return <ArtistsDirectoryScreen artists={allArtists} loading={artistsLoading} onNavigate={handleNavigate} />;
      case 'artist-detail': {
        const artist = allArtists.find(a => a.slug === slug) || allArtists[0] || ARTISTS[0];
        return (
          <ArtistProfileScreen
            artist={artist} allTracks={allSongs}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'privacy-policy':
        return <PrivacyPolicyScreen />;
      default:
        return (
          <HomeScreen
            tracks={allSongs} albums={allAlbums} artists={allArtists}
            albumsLoading={albumsLoading} artistsLoading={artistsLoading}
            currentTrack={currentTrack} isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <StatusBar style="light" />

        <View style={styles.mainContent}>{renderScreen()}</View>

        {/* Spotify-style floating mini-player with close button */}
        {miniPlayerVisible && (
          <FloatingMiniPlayer
            track={currentTrack}
            isPlaying={isPlaying}
            progressPercent={progressPercent}
            progressSeconds={progressSeconds}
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
