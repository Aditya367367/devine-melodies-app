import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {
  ArrowLeft,
  Play,
  Pause,
  Radio,
  Clock,
  Disc,
} from 'lucide-react-native';
import { Album, ScreenRoute, Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useAlbumDetail } from '../hooks/useAlbumDetail';
import { DetailSkeleton } from '../components/Skeleton';
import { joinMeta } from '../utils/format';

interface AlbumDetailScreenProps {
  album: Album;
  allTracks?: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onBack: () => void;
  onPlayTrack: (track: Track) => void;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const AlbumDetailScreen: React.FC<AlbumDetailScreenProps> = ({
  album: initialAlbum,
  allTracks = [],
  currentTrack,
  isPlaying,
  onBack,
  onPlayTrack,
  onNavigate,
}) => {
  // Live fetch album from Django backend to support dynamic multiple songs per album
  const { album: liveAlbum, loading } = useAlbumDetail(initialAlbum?.slug);
  const album = liveAlbum || initialAlbum;
  const albumTracks = Array.isArray(album.tracks) ? album.tracks : [];

  if (loading) {
    return <View style={styles.container}><DetailSkeleton /></View>;
  }

  const handlePlayEntry = (entry: typeof albumTracks[number]) => {
    const matched = allTracks.find(
      (t) => t.slug === entry.slug || t.title === entry.title
    );
    if (matched) {
      onPlayTrack(matched);
    } else {
      // Build a full Track object so songs from backend can play
      const trackObj: Track = {
        id: entry.slug || `trk-${entry.trackNumber}-${album.slug}`,
        slug: entry.slug || '',
        title: entry.title,
        artistDisplay: album.primaryArtist,
        albumTitle: album.title,
        albumSlug: album.slug,
        durationSec: entry.durationSec || 0,
        durationFormatted: entry.durationFormatted || '',
        coverArt: album.coverArt,
        audioUrl: entry.audioUrl,
        releaseYear: album.releaseYear,
        releaseDate: album.releaseDate || '',
        genre: album.genre,
        language: 'Hindi',
        label: 'DivineMelodies',
        isrc: '',
        accentColor: '#D9A441',
        baseFrequency: 432,
        bpm: 108,
        backstory: '',
        producerCredits: 'Divine Melodies Studio A',
        lyrics: [],
        artists: [],
      };
      onPlayTrack(trackObj);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={22} color="#FAFAFA" />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {album.title}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Album Showcase */}
      <View style={styles.heroSection}>
        <Image
          source={resolveImage(album.coverArt)}
          style={styles.coverArt}
          resizeMode="cover"
        />

        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Radio size={12} color="#D9A441" />
            <Text style={styles.badgeText}>HD Audio</Text>
          </View>
          {!!album.genre && (
            <View style={styles.genreBadge}>
              <Text style={styles.genreBadgeText}>{album.genre}</Text>
            </View>
          )}
        </View>

        <Text style={styles.albumTitle}>{album.title}</Text>
        <TouchableOpacity
          onPress={() => onNavigate('artist-detail', album.artistSlug)}
        >
          {!!album.primaryArtist && <Text style={styles.artistName}>{album.primaryArtist}</Text>}
        </TouchableOpacity>

        <Text style={styles.metaInfo}>
          {joinMeta(album.releaseYear, `${album.songCount} ${album.songCount === 1 ? 'Track' : 'Tracks'}`, album.totalDuration)}
        </Text>

        {albumTracks.length > 0 && (
          <TouchableOpacity
            style={styles.playAllBtn}
            activeOpacity={0.8}
            onPress={() => {
              // "Play" must never pause: skip if the first track is already playing.
              const first = albumTracks[0];
              const alreadyPlaying = isPlaying && (currentTrack.slug === first.slug || currentTrack.title === first.title);
              if (!alreadyPlaying) handlePlayEntry(first);
            }}
          >
            <Play size={18} color="#0B0B0E" style={{ marginLeft: 2 }} />
            <Text style={styles.playAllText}>Play Album</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Track Listing */}
      <View style={styles.trackListSection}>
        <Text style={styles.trackListHeading}>Tracklist</Text>

        {albumTracks.map((entry, idx) => {
          const isThisPlaying =
            (currentTrack.slug === entry.slug || currentTrack.title === entry.title) &&
            isPlaying;

          return (
            <TouchableOpacity
              key={entry.trackNumber}
              style={styles.trackRow}
              activeOpacity={0.7}
              onPress={() => handlePlayEntry(entry)}
            >
              <Text style={styles.trackNum}>
                {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
              </Text>

              <View style={styles.trackDetails}>
                <Text
                  style={[
                    styles.trackTitle,
                    isThisPlaying && { color: '#D9A441' },
                  ]}
                  numberOfLines={1}
                >
                  {entry.title}
                </Text>
                <Text style={styles.vocalistText} numberOfLines={1}>
                  feat. {entry.featuredVocalist}
                </Text>
              </View>

              <Text style={styles.durationText}>{entry.durationFormatted}</Text>

              <View
                style={[
                  styles.playActionBtn,
                  isThisPlaying && styles.activePlayActionBtn,
                ]}
              >
                {isThisPlaying ? (
                  <Pause size={12} color="#0B0B0E" />
                ) : (
                  <Play
                    size={12}
                    color={isThisPlaying ? '#0B0B0E' : '#D9A441'}
                    style={{ marginLeft: 2 }}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        })}
        {albumTracks.length === 0 && (
          <Text style={styles.emptyTracksText}>No tracks are available for this album yet.</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
  scrollContent: {
    paddingBottom: 110,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  backButton: {
    padding: 8,
  },
  navTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  heroSection: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 10,
    marginBottom: 24,
  },
  coverArt: {
    width: 200,
    height: 200,
    borderRadius: 20,
    backgroundColor: '#1E1E24',
    marginBottom: 16,
    shadowColor: '#D9A441',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D9A441',
  },
  genreBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  genreBadgeText: {
    fontSize: 10,
    color: '#A1A1AA',
    fontWeight: '600',
  },
  albumTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FAFAFA',
    textAlign: 'center',
    letterSpacing: -0.4,
  },
  artistName: {
    fontSize: 14,
    color: '#D9A441',
    fontWeight: '600',
    marginTop: 4,
  },
  metaInfo: {
    fontSize: 12,
    color: '#71717A',
    marginTop: 6,
    marginBottom: 16,
  },
  playAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D9A441',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: '#D9A441',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 6,
  },
  playAllText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#0B0B0E',
  },
  trackListSection: {
    paddingHorizontal: 20,
  },
  trackListHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAFAFA',
    marginBottom: 12,
  },
  emptyTracksText: {
    color: '#71717A',
    fontSize: 13,
    paddingVertical: 20,
    textAlign: 'center',
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  trackNum: {
    width: 26,
    fontSize: 12,
    fontFamily: 'monospace',
    color: '#52525B',
  },
  trackDetails: {
    flex: 1,
    marginRight: 12,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  vocalistText: {
    fontSize: 11,
    color: '#71717A',
    marginTop: 2,
  },
  durationText: {
    fontSize: 11,
    color: '#71717A',
    marginRight: 10,
  },
  playActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePlayActionBtn: {
    backgroundColor: '#D9A441',
  },
});
