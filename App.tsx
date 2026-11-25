import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  Modal,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

// import { TRACKS, ALBUMS, ARTISTS } from './src/data/mockCatalog';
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
import { useSongs, useAlbums, useArtists } from './src/hooks';

export default function App() {
  const { songs: catalogSongs } = useSongs();
  const { albums: catalogAlbums } = useAlbums();
  const { artists: catalogArtists } = useArtists();

  const allSongs = catalogSongs || [];
  const allAlbums = catalogAlbums || [];
  const allArtists = catalogArtists || [];

  const [route, setRoute] = useState<ScreenRoute>('home');
  const [slug, setSlug] = useState<string | undefined>(undefined);
  const [history, setHistory] = useState<{ route: ScreenRoute; slug?: string }[]>([
    { route: 'home' },
  ]);

  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);

  const activeTrack: Track = currentTrack || allSongs[0] || ({
    id: 'dm-default',
    slug: 'sacred-resonance',
    title: 'Divine Melodies',
    artistDisplay: 'Studio Live',
    albumSlug: 'ethereal-echoes',
    albumTitle: 'Studio Master',
    releaseYear: 2026,
    releaseDate: '2026-09-18',
    genre: 'Sufi Fusion',
    language: 'Hindi',
    label: 'DivineMelodies',
    isrc: 'ISRC-IN-D01-26-00142',
    durationSec: 300,
    durationFormatted: '05:00',
    coverArt: '',
    accentColor: '#D9A441',
    baseFrequency: 220,
    bpm: 78,
    backstory: '',
    producerCredits: '',
    lyrics: [],
    artists: [],
  } as Track);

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
    if (allSongs.length === 0) return;
    const idx = allSongs.findIndex(t => t.id === activeTrack.id);
    const next = shuffle
      ? allSongs[Math.floor(Math.random() * allSongs.length)]
      : allSongs[(idx + 1) % allSongs.length];
    handlePlayTrack(next);
  }, [activeTrack, shuffle, handlePlayTrack, allSongs]);

  const handlePrevTrack = useCallback(() => {
    if (allSongs.length === 0) return;
    const idx = allSongs.findIndex(t => t.id === activeTrack.id);
    handlePlayTrack(allSongs[(idx - 1 + allSongs.length) % allSongs.length]);
  }, [activeTrack, handlePlayTrack, allSongs]);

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
            currentTrack={activeTrack} isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      case 'songs':
        return (
          <SongsExplorerScreen
            tracks={allSongs} currentTrack={activeTrack}
            isPlaying={isPlaying} onPlayTrack={handlePlayTrack}
          />
        );
      case 'albums':
        return <AlbumsDirectoryScreen albums={allAlbums} onNavigate={handleNavigate} />;
      case 'album-detail': {
        const album = allAlbums.find(a => a.slug === slug) || allAlbums[0];
        if (!album) return null;
        return (
          <AlbumDetailScreen
            album={album} allTracks={allSongs}
            currentTrack={activeTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'artists':
        return <ArtistsDirectoryScreen artists={allArtists} onNavigate={handleNavigate} />;
      case 'artist-detail': {
        const artist = allArtists.find(a => a.slug === slug) || allArtists[0];
        if (!artist) return null;
        return (
          <ArtistProfileScreen
            artist={artist} allTracks={allSongs}
            currentTrack={activeTrack} isPlaying={isPlaying}
            onBack={handleBack} onPlayTrack={handlePlayTrack} onNavigate={handleNavigate}
          />
        );
      }
      case 'catalogue':
        return (
          <CatalogueScreen
            tracks={allSongs} currentTrack={activeTrack}
            isPlaying={isPlaying} onPlayTrack={handlePlayTrack}
          />
        );
      default:
        return (
          <HomeScreen
            tracks={allSongs} albums={allAlbums} artists={allArtists}
            currentTrack={activeTrack} isPlaying={isPlaying}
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
            track={activeTrack}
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
              track={activeTrack}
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
