import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle,
  Play,
  Pause,
  MapPin,
  Music,
} from 'lucide-react-native';
import { Artist, ScreenRoute, Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useArtistDetail } from '../hooks/useArtistDetail';

const { width } = Dimensions.get('window');

interface ArtistProfileScreenProps {
  artist: Artist;
  allTracks?: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onBack: () => void;
  onPlayTrack: (track: Track) => void;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const ArtistProfileScreen: React.FC<ArtistProfileScreenProps> = ({
  artist: initialArtist,
  allTracks = [],
  currentTrack,
  isPlaying,
  onBack,
  onPlayTrack,
  onNavigate,
}) => {
  const { artist: liveArtist } = useArtistDetail(initialArtist?.slug);
  const artist = liveArtist || initialArtist;

  const artistTracks = allTracks.filter(
    (t) =>
      t.artists.some((a) => a.slug === artist.slug) ||
      t.artistDisplay.toLowerCase().includes(artist.name.toLowerCase())
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Bar */}
      <View style={styles.navRow}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ArrowLeft size={22} color="#FAFAFA" />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>
          {artist.name}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Artist Profile Header */}
      <View style={styles.profileHeader}>
        <Image
          source={resolveImage(artist.avatar)}
          style={styles.avatar}
        />

        <View style={styles.nameRow}>
          <Text style={styles.artistName}>{artist.name}</Text>
          {artist.verified && (
            <CheckCircle size={18} color="#D9A441" style={{ marginLeft: 6 }} />
          )}
        </View>

        <Text style={styles.artistRole}>{artist.role}</Text>

        <View style={styles.locationRow}>
          <MapPin size={12} color="#71717A" />
          <Text style={styles.locationText}>{artist.location}</Text>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.followersText}>{artist.followers} followers</Text>
        </View>

        {/* Bio */}
        <View style={styles.bioCard}>
          <Text style={styles.bioText}>{artist.bio}</Text>
        </View>
      </View>

      {/* Discography Tracks */}
      <View style={styles.tracksSection}>
        <Text style={styles.sectionHeading}>
          Featured Releases ({artistTracks.length})
        </Text>

        {artistTracks.map((item, idx) => {
          const isThisPlaying = currentTrack.id === item.id && isPlaying;
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.trackRow}
              activeOpacity={0.7}
              onPress={() => onPlayTrack(item)}
            >
              <Text style={styles.trackIndex}>
                {idx < 9 ? `0${idx + 1}` : idx + 1}
              </Text>

              <Image
                source={resolveImage(item.coverArt)}
                style={styles.trackThumb}
              />

              <View style={styles.trackMeta}>
                <Text
                  style={[
                    styles.trackTitle,
                    isThisPlaying && { color: '#D9A441' },
                  ]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Text style={styles.trackAlbum} numberOfLines={1}>
                  {item.albumTitle} · {item.genre}
                </Text>
              </View>

              <Text style={styles.duration}>{item.durationFormatted}</Text>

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
  profileHeader: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
  },
  avatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: '#1E1E24',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#D9A441',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  artistName: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FAFAFA',
    letterSpacing: -0.3,
  },
  artistRole: {
    fontSize: 13,
    color: '#D9A441',
    fontWeight: '600',
    marginTop: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  locationText: {
    fontSize: 11,
    color: '#71717A',
  },
  dot: {
    fontSize: 11,
    color: '#52525B',
  },
  followersText: {
    fontSize: 11,
    color: '#A1A1AA',
  },
  bioCard: {
    backgroundColor: '#141419',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginTop: 16,
    width: '100%',
  },
  bioText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#A1A1AA',
  },
  tracksSection: {
    paddingHorizontal: 20,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAFAFA',
    marginBottom: 12,
  },
  trackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  trackIndex: {
    width: 24,
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#52525B',
  },
  trackThumb: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1E1E24',
    marginRight: 10,
  },
  trackMeta: {
    flex: 1,
    marginRight: 8,
  },
  trackTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  trackAlbum: {
    fontSize: 11,
    color: '#71717A',
    marginTop: 2,
  },
  duration: {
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
