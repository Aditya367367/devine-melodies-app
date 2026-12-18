import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle,
  Play,
  Pause,
  MapPin,
  Music,
  Music2,
  Camera,
  PlayCircle,
  Globe2,
} from 'lucide-react-native';
import { Artist, ScreenRoute, Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useArtistDetail } from '../hooks/useArtistDetail';
import { useSongs } from '../hooks/useSongs';
import { DetailSkeleton } from '../components/Skeleton';
import { joinMeta } from '../utils/format';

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
  const { artist: liveArtist, loading } = useArtistDetail(initialArtist?.slug);
  const artist = liveArtist || initialArtist;
  const { songs: artistTracks, loading: tracksLoading } = useSongs({ artist: artist.slug });
  const hasLocation = !!artist.location?.trim();
  const followerCount = artist.followers?.trim() ?? '';
  const hasFollowers = followerCount !== '' && followerCount !== '0';
  const hasBio = !!artist.bio?.trim();

  if (loading || tracksLoading) {
    return <View style={styles.container}><DetailSkeleton /></View>;
  }

  const socialLinks = [
    { label: 'Spotify', url: artist.socials.spotify, Icon: Music2 },
    { label: 'Apple Music', url: artist.socials.appleMusic, Icon: Music },
    { label: 'YouTube', url: artist.socials.youtube, Icon: PlayCircle },
    { label: 'Instagram', url: artist.socials.instagram, Icon: Camera },
  ].filter((link) => /^https:\/\//i.test(link.url));

  const openSocialLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      // A malformed or unsupported URL should not interrupt the profile screen.
    }
  };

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

        {!!artist.role && <Text style={styles.artistRole}>{artist.role}</Text>}

        {(hasLocation || hasFollowers) && (
          <View style={styles.locationRow}>
            {hasLocation && <>
              <MapPin size={12} color="#71717A" />
              <Text style={styles.locationText}>{artist.location}</Text>
            </>}
            {hasLocation && hasFollowers && <Text style={styles.dot}>·</Text>}
            {hasFollowers && <Text style={styles.followersText}>{artist.followers} followers</Text>}
          </View>
        )}

        {/* Bio: hidden until the admin adds one */}
        {hasBio && (
          <View style={styles.bioCard}>
            <Text style={styles.bioText}>{artist.bio}</Text>
          </View>
        )}

        {socialLinks.length > 0 && (
          <View style={styles.socialSection}>
            <Text style={styles.socialLabel}>CONNECT</Text>
            <View style={styles.socialLinks}>
              {socialLinks.map(({ label, url, Icon }) => (
                <TouchableOpacity
                  key={label}
                  style={styles.socialButton}
                  onPress={() => openSocialLink(url)}
                  activeOpacity={0.7}
                  accessibilityRole="link"
                  accessibilityLabel={`Open ${artist.name} on ${label}`}
                >
                  <Icon size={18} color="#D9A441" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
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
                  {joinMeta(item.albumTitle, item.genre)}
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
        {artistTracks.length === 0 && (
          <Text style={styles.emptyTracksText}>No releases are available for this artist yet.</Text>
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
  socialSection: {
    alignItems: 'center',
    marginTop: 18,
  },
  socialLabel: {
    color: '#71717A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 9,
  },
  socialLinks: {
    flexDirection: 'row',
    gap: 10,
  },
  socialButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(217, 164, 65, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(217, 164, 65, 0.3)',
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
  emptyTracksText: {
    color: '#71717A',
    fontSize: 13,
    paddingVertical: 20,
    textAlign: 'center',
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
