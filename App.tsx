import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  Modal,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  initialWindowMetrics,
} from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { TRACKS } from './src/data/mockCatalog';
import { ScreenRoute, Track } from './src/types/music';
import { nativeAudio } from './src/utils/nativeAudio';

import { BottomNavBar } from './src/components/BottomNavBar';
import { FloatingMiniPlayer } from './src/components/FloatingMiniPlayer';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { OfflineBanner } from './src/components/OfflineBanner';

import { HomeScreen } from './src/screens/HomeScreen';
import { SongsExplorerScreen } from './src/screens/SongsExplorerScreen';
import { AlbumsDirectoryScreen } from './src/screens/AlbumsDirectoryScreen';
import { AlbumDetailScreen } from './src/screens/AlbumDetailScreen';
import { ArtistsDirectoryScreen } from './src/screens/ArtistsDirectoryScreen';
import { ArtistProfileScreen } from './src/screens/ArtistProfileScreen';
import { NowPlayingScreen } from './src/screens/NowPlayingScreen';
import { PrivacyPolicyScreen } from './src/screens/PrivacyPolicyScreen';
import { SupportScreen } from './src/screens/SupportScreen';
import { AlbumRoute, ArtistRoute } from './src/screens/DetailRoute';
import { useSongs, useAlbums, useArtists } from './src/hooks';
import { MAX_APP_WIDTH } from './src/utils/responsive';

const SUPPORTED_ROUTES = new Set<ScreenRoute>([
  'home', 'songs', 'albums', 'album-detail', 'artists', 'artist-detail', 'privacy-policy', 'support',
]);

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const { songs: catalogSongs } = useSongs();
  const { albums: catalogAlbums, loading: albumsLoading } = useAlbums();
  const { artists: catalogArtists, loading: artistsLoading } = useArtists();

  // The hooks return real API data (sample data only in development, on API errors).
  const allSongs = catalogSongs ?? [];
  const allAlbums = catalogAlbums ?? [];
  const allArtists = catalogArtists ?? [];

  const [route, setRoute] = useState<ScreenRoute>('home');
  const [slug, setSlug] = useState<string | undefined>(undefined);
  const [history, setHistory] = useState<{ route: ScreenRoute; slug?: string }[]>([
    { route: 'home' },
  ]);

  // Placeholder until the first play; the player UI stays hidden until then.
  const [currentTrack, setCurrentTrack] = useState<Track>(TRACKS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);
  const [progressSeconds, setProgressSeconds] = useState(0);
  const [miniPlayerVisible, setMiniPlayerVisible] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);

  // Keep the latest queue/current track/shuffle values without rebuilding the
  // audio end-of-track callback on every playback progress update.
  const allSongsRef = useRef<Track[]>(allSongs);
  const currentTrackRef = useRef<Track>(currentTrack);
  const shuffleRef = useRef(shuffle);
  allSongsRef.current = allSongs;
  currentTrackRef.current = currentTrack;
  shuffleRef.current = shuffle;

  // Initialize audio once when the app starts.
  useEffect(() => {
    void nativeAudio.initialize();
  }, []);

  // Keep React UI synchronized with the audio engine.
  useEffect(() => {
    const unsubscribe = nativeAudio.subscribe((status) => {
      setIsPlaying(status.isPlaying);
      setProgressPercent(status.progressPercent);
      setProgressSeconds(Math.floor(status.positionMillis / 1000));
      setMiniPlayerVisible(nativeAudio.isMiniPlayerVisible);
    });

    return unsubscribe;
  }, []);

  // Navigation.
  const goBack = useCallback((): boolean => {
    if (history.length > 1) {
      const nextHistory = history.slice(0, -1);
      const previous = nextHistory[nextHistory.length - 1];
      setHistory(nextHistory);
      setRoute(previous.route);
      setSlug(previous.slug);
      return true;
    }
    if (route !== 'home') {
      setHistory([{ route: 'home' }]);
      setRoute('home');
      setSlug(undefined);
      return true;
    }
    return false;
  }, [history, route]);

  // Android hardware back button.
  useEffect(() => {
    const onBack = () => {
      if (isNowPlayingOpen) {
        setIsNowPlayingOpen(false);
        return true;
      }
      return goBack();
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => subscription.remove();
  }, [goBack, isNowPlayingOpen]);

  const handleNavigate = useCallback((nextRoute: ScreenRoute, nextSlug?: string) => {
    if (nextRoute === 'song-detail') {
      setIsNowPlayingOpen(true);
      return;
    }

    // Unknown routes (e.g. legacy 'contact') used to render Home while still
    // pushing history. Map them to a real screen instead.
    const target: ScreenRoute = SUPPORTED_ROUTES.has(nextRoute)
      ? nextRoute
      : nextRoute === 'contact' ? 'support' : 'home';

    setHistory((previous) => {
      const top = previous[previous.length - 1];
      if (top && top.route === target && top.slug === nextSlug) return previous;
      return [...previous, { route: target, slug: nextSlug }];
    });
    setRoute(target);
    setSlug(nextSlug);
  }, []);

  // Bottom tabs reset the stack so back history doesn't grow on every tab tap.
  const handleTabPress = useCallback((nextRoute: ScreenRoute) => {
    setHistory(nextRoute === 'home' ? [{ route: 'home' }] : [{ route: 'home' }, { route: nextRoute }]);
    setRoute(nextRoute);
    setSlug(undefined);
  }, []);

  const handleBack = useCallback(() => {
    goBack();
  }, [goBack]);

  // Playback handlers.
  /** Always (re)start a track from the beginning: used by next/prev/auto-advance. */
  const startTrack = useCallback((track: Track) => {
    setCurrentTrack(track);
    nativeAudio.playTrack(track);
    setMiniPlayerVisible(true);
    setProgressPercent(0);
    setProgressSeconds(0);
  }, []);

  /** Tapping a track in the UI: toggles if it's already the loaded track. */
  const handlePlayTrack = useCallback((track: Track) => {
    if (track.id === currentTrackRef.current.id && nativeAudio.isMiniPlayerVisible) {
      nativeAudio.togglePlayPause();
      return;
    }
    startTrack(track);
  }, [startTrack]);

  const handleTogglePlay = useCallback(() => {
    nativeAudio.togglePlayPause();
  }, []);

  const handleNextTrack = useCallback(() => {
    const list = allSongsRef.current;
    if (list.length === 0) return;

    const activeTrack = currentTrackRef.current;
    const index = list.findIndex((track) => track.id === activeTrack.id);
    let nextTrack: Track;

    if (shuffleRef.current && list.length > 1) {
      const alternatives = list.filter((track) => track.id !== activeTrack.id);
      nextTrack = alternatives[Math.floor(Math.random() * alternatives.length)];
    } else {
      const currentIndex = index >= 0 ? index : 0;
      nextTrack = list[(currentIndex + 1) % list.length];
    }

    startTrack(nextTrack);
  }, [startTrack]);

  // When a song finishes, automatically play the next song.
  // The audio engine handles Repeat One itself; otherwise this callback
  // respects the current Shuffle setting.
  useEffect(() => {
    nativeAudio.setOnTrackEnded(handleNextTrack);
    return () => nativeAudio.setOnTrackEnded(null);
  }, [handleNextTrack]);

  const handleToggleShuffle = useCallback(() => {
    setShuffle((value) => !value);
  }, []);

  const handleToggleRepeat = useCallback(() => {
    const nextValue = !repeat;
    setRepeat(nextValue);
    nativeAudio.setRepeatCurrentTrack(nextValue);
  }, [repeat]);

  const handlePrevTrack = useCallback(() => {
    // Standard player behaviour: restart the song if we're more than 3s in.
    if (progressSeconds > 3) {
      nativeAudio.seekTo(0);
      return;
    }
    const list = allSongs;
    if (list.length === 0) {
      nativeAudio.seekTo(0);
      return;
    }
    const index = Math.max(0, list.findIndex((track) => track.id === currentTrack.id));
    startTrack(list[(index - 1 + list.length) % list.length]);
  }, [allSongs, currentTrack, startTrack, progressSeconds]);

  const handleCloseMiniPlayer = useCallback(() => {
    nativeAudio.closeMiniPlayer();
    setMiniPlayerVisible(false);
  }, []);

  // Select the screen for the current navigation route.
  const renderScreen = () => {
    switch (route) {
      case 'home':
        return (
          <HomeScreen
            tracks={allSongs}
            albums={allAlbums}
            artists={allArtists}
            albumsLoading={albumsLoading}
            artistsLoading={artistsLoading}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        );

      case 'songs':
        return (
          <SongsExplorerScreen
            tracks={allSongs}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
          />
        );

      case 'albums':
        return (
          <AlbumsDirectoryScreen
            albums={allAlbums}
            loading={albumsLoading}
            onNavigate={handleNavigate}
          />
        );

      case 'album-detail':
        return (
          <AlbumRoute
            key={slug}
            slug={slug}
            items={allAlbums}
            onBack={handleBack}
            render={(album) => (
              <AlbumDetailScreen
                album={album}
                allTracks={allSongs}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onBack={handleBack}
                onPlayTrack={handlePlayTrack}
                onNavigate={handleNavigate}
              />
            )}
          />
        );

      case 'artists':
        return (
          <ArtistsDirectoryScreen
            artists={allArtists}
            loading={artistsLoading}
            onNavigate={handleNavigate}
          />
        );

      case 'artist-detail':
        return (
          <ArtistRoute
            key={slug}
            slug={slug}
            items={allArtists}
            onBack={handleBack}
            render={(artist) => (
              <ArtistProfileScreen
                artist={artist}
                allTracks={allSongs}
                currentTrack={currentTrack}
                isPlaying={isPlaying}
                onBack={handleBack}
                onPlayTrack={handlePlayTrack}
                onNavigate={handleNavigate}
              />
            )}
          />
        );

      case 'privacy-policy':
        return <PrivacyPolicyScreen onBack={history.length > 2 ? handleBack : undefined} />;

      case 'support':
        return <SupportScreen initialCategory={slug} onNavigate={handleNavigate} />;

      default:
        return (
          <HomeScreen
            tracks={allSongs}
            albums={allAlbums}
            artists={allArtists}
            albumsLoading={albumsLoading}
            artistsLoading={artistsLoading}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'left', 'right', 'bottom']}
      >
        <StatusBar style="light" />

        <View style={styles.appShell}>
          <OfflineBanner />
          <View style={styles.mainContent}>{renderScreen()}</View>

          {/* Floating mini-player appears above the bottom navigation. */}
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

          {/* Pass isPlaying so the Songs tab can show its playing indicator. */}
          <BottomNavBar
            activeRoute={route}
            isPlaying={isPlaying}
            onNavigate={handleTabPress}
          />
        </View>

        {/* Full-screen Now Playing modal. */}
        <Modal
          visible={isNowPlayingOpen}
          animationType="slide"
          presentationStyle="fullScreen"
          onRequestClose={() => setIsNowPlayingOpen(false)}
        >
          <SafeAreaView
            style={styles.modalSafeArea}
            edges={['top', 'bottom']}
          >
            <StatusBar style="light" />
            <NowPlayingScreen
              track={currentTrack}
              isPlaying={isPlaying}
              progressPercent={progressPercent}
              shuffle={shuffle}
              repeat={repeat}
              onClose={() => setIsNowPlayingOpen(false)}
              onTogglePlay={handleTogglePlay}
              onSeek={(percent) => nativeAudio.seekTo(percent)}
              onPrev={handlePrevTrack}
              onNext={handleNextTrack}
              onToggleShuffle={handleToggleShuffle}
              onToggleRepeat={handleToggleRepeat}
              onNavigate={(nextRoute, nextSlug) => {
                setIsNowPlayingOpen(false);
                handleNavigate(nextRoute, nextSlug);
              }}
            />
          </SafeAreaView>
        </Modal>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
  appShell: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    alignSelf: 'center',
  },
  mainContent: {
    flex: 1,
  },
  modalSafeArea: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
});
