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
import { MAX_APP_WIDTH } from './src/utils/responsive';

export default function App() {
  const { songs: catalogSongs } = useSongs();
  const { albums: catalogAlbums, loading: albumsLoading } = useAlbums();
  const { artists: catalogArtists, loading: artistsLoading } = useArtists();

  const allSongs = catalogSongs?.length ? catalogSongs : TRACKS;
  const allAlbums = catalogAlbums?.length ? catalogAlbums : ALBUMS;
  const allArtists = catalogArtists?.length ? catalogArtists : ARTISTS;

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

  // Android hardware back button.
  useEffect(() => {
    const onBack = () => {
      if (isNowPlayingOpen) {
        setIsNowPlayingOpen(false);
        return true;
      }

      if (history.length > 1) {
        const nextHistory = [...history];
        nextHistory.pop();
        const previous = nextHistory[nextHistory.length - 1];
        setHistory(nextHistory);
        setRoute(previous.route);
        setSlug(previous.slug);
        return true;
      }

      return false;
    };

    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      onBack
    );

    return () => subscription.remove();
  }, [history, isNowPlayingOpen]);

  // Navigation.
  const handleNavigate = useCallback((nextRoute: ScreenRoute, nextSlug?: string) => {
    if (nextRoute === 'song-detail') {
      setIsNowPlayingOpen(true);
      return;
    }

    setHistory((previous) => [...previous, { route: nextRoute, slug: nextSlug }]);
    setRoute(nextRoute);
    setSlug(nextSlug);
  }, []);

  const handleBack = useCallback(() => {
    if (history.length > 1) {
      const nextHistory = [...history];
      nextHistory.pop();
      const previous = nextHistory[nextHistory.length - 1];
      setHistory(nextHistory);
      setRoute(previous.route);
      setSlug(previous.slug);
    } else {
      setRoute('home');
      setSlug(undefined);
    }
  }, [history]);

  // Playback handlers.
  const handlePlayTrack = useCallback((track: Track) => {
    setCurrentTrack(track);
    nativeAudio.playTrack(track);
    setMiniPlayerVisible(true);
    setProgressPercent(0);
    setProgressSeconds(0);
  }, []);

  const handleTogglePlay = useCallback(() => {
    nativeAudio.togglePlayPause();
  }, []);

  const handleNextTrack = useCallback(() => {
    const list = allSongsRef.current.length > 0 ? allSongsRef.current : TRACKS;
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

    handlePlayTrack(nextTrack);
  }, [handlePlayTrack]);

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
    const list = allSongs.length > 0 ? allSongs : TRACKS;
    const index = list.findIndex((track) => track.id === currentTrack.id);
    handlePlayTrack(list[(index - 1 + list.length) % list.length]);
  }, [allSongs, currentTrack, handlePlayTrack]);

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

      case 'album-detail': {
        const album =
          allAlbums.find((item) => item.slug === slug) ||
          allAlbums[0] ||
          ALBUMS[0];

        return (
          <AlbumDetailScreen
            album={album}
            allTracks={allSongs}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onBack={handleBack}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        );
      }

      case 'artists':
        return (
          <ArtistsDirectoryScreen
            artists={allArtists}
            loading={artistsLoading}
            onNavigate={handleNavigate}
          />
        );

      case 'artist-detail': {
        const artist =
          allArtists.find((item) => item.slug === slug) ||
          allArtists[0] ||
          ARTISTS[0];

        return (
          <ArtistProfileScreen
            artist={artist}
            allTracks={allSongs}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onBack={handleBack}
            onPlayTrack={handlePlayTrack}
            onNavigate={handleNavigate}
          />
        );
      }

      case 'privacy-policy':
        return <PrivacyPolicyScreen />;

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
            onNavigate={handleNavigate}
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
