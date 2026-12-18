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
  Play,
  Pause,
  ChevronRight,
  Disc3,
  Sparkles,
  Sliders,
  Radio,
  Headset,
} from 'lucide-react-native';
import { Album, Artist, ScreenRoute, Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useHomeConfig } from '../hooks/useHomeConfig';
import { useTrendingSongs } from '../hooks/useTrendingSongs';
import { useBranding } from '../hooks/useBranding';
import { HorizontalCardSkeleton, SkeletonBlock } from '../components/Skeleton';
import { useResponsiveLayout } from '../utils/responsive';
import { LinearGradient } from 'expo-linear-gradient';
import { joinMeta } from '../utils/format';

interface HomeScreenProps {
  tracks?: Track[];
  albums?: Album[];
  artists?: Artist[];
  albumsLoading?: boolean;
  artistsLoading?: boolean;
  currentTrack: Track;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  tracks: propTracks,
  albums: propAlbums,
  artists: propArtists,
  albumsLoading = false,
  artistsLoading = false,
  currentTrack,
  isPlaying,
  onPlayTrack,
  onNavigate,
}) => {
  // Connect to Django backend APIs via custom hooks with graceful fallbacks
  const { branding, loading: brandingLoading } = useBranding();
  const { homeConfig, loading: homeLoading } = useHomeConfig();
  const { trendingSongs, loading: trendingLoading } = useTrendingSongs();
  const { contentWidth, isCompactMobile, isTablet } = useResponsiveLayout();

  const heroHeight = isTablet ? 290 : isCompactMobile ? 228 : 252;
  const trackCardWidth = isTablet ? 152 : isCompactMobile ? 122 : 134;
  const albumCardWidth = isTablet
    ? 256
    : Math.min(Math.max(Math.round(contentWidth * 0.58), 204), 240);
  const albumCoverHeight = isTablet ? 120 : isCompactMobile ? 96 : 104;

  // Dynamic values with fallback to props / mock data
  const displayedAlbums = propAlbums || [];
  const displayedArtists = propArtists || [];
  const displayedTrending = (trendingSongs && trendingSongs.length > 0)
    ? trendingSongs
    : (propTracks?.filter(t => t.isTrending !== false) || []);

  // Top Section Hero Song (Configurable by admin via Django backend)
  const featuredTrack = homeConfig.featuredSong || (propTracks && propTracks[0]);
  const heroImageUri = homeConfig.heroImageUrl || featuredTrack?.coverArt;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Studio Header - Admin editable logo & site title */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {brandingLoading ? <SkeletonBlock style={styles.headerSkeleton} /> : <>
            {branding.logoUrl ? (
              <Image
                source={resolveImage(branding.logoUrl)}
                style={styles.logoImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.logoBadge}>
                <Disc3 size={18} color="#0B0B0E" />
              </View>
            )}
            <View style={styles.headerTextCol}>
              <Text style={styles.studioSubtitle} numberOfLines={1}>{branding.tagline ? branding.tagline.toUpperCase() : 'STUDIO A · MUMBAI'}</Text>
              <Text style={styles.studioTitle} numberOfLines={1}>{branding.siteName || 'Divine Melodies'}</Text>
            </View>
          </>}
        </View>

        <TouchableOpacity
          style={styles.quickActionBadge}
          onPress={() => onNavigate('support')}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Help and support"
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Headset size={14} color="#D9A441" />
          <Text style={styles.quickActionText}>Help</Text>
        </TouchableOpacity>
      </View>

      {/* Featured Release Hero Banner (Configured via Django HomeConfig API) */}
      {homeLoading ? <View style={[styles.heroSkeleton, { height: heroHeight }]}><SkeletonBlock style={styles.heroSkeletonArtwork} /></View> : featuredTrack && (
        <View style={[styles.heroCard, { height: heroHeight }]}>
          <Image
            source={resolveImage(heroImageUri)}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <LinearGradient
            colors={['rgba(11,11,14,0.05)', 'rgba(11,11,14,0.55)', 'rgba(11,11,14,0.95)']}
            locations={[0, 0.45, 1]}
            style={styles.heroOverlay}
          >
            <View style={styles.heroBadgeRow}>
              <View style={styles.spotlightPill}>
                <Radio size={12} color="#D9A441" />
                <Text style={styles.spotlightText}>SPOTLIGHT RELEASE</Text>
              </View>
              {!!featuredTrack.releaseYear && <Text style={styles.heroYear}>{featuredTrack.releaseYear}</Text>}
            </View>

            <Text style={styles.heroTrackTitle} numberOfLines={2}>
              {homeConfig.title || featuredTrack.title}
            </Text>
            <Text style={styles.heroArtist}>
              {homeConfig.subtitle || featuredTrack.artistDisplay}
            </Text>

            <View style={styles.heroButtonRow}>
              <TouchableOpacity
                style={styles.heroPrimaryBtn}
                activeOpacity={0.8}
                onPress={() => onPlayTrack(featuredTrack)}
              >
                {currentTrack.id === featuredTrack.id && isPlaying ? (
                  <Pause size={18} color="#0B0B0E" />
                ) : (
                  <Play size={18} color="#0B0B0E" style={{ marginLeft: 2 }} />
                )}
                <Text style={styles.heroPrimaryText}>
                  {currentTrack.id === featuredTrack.id && isPlaying
                    ? 'Pause'
                    : (homeConfig.primaryButtonText || 'Stream Master')}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.heroSecondaryBtn}
                activeOpacity={0.8}
                onPress={() =>
                  onNavigate(
                    homeConfig.secondaryRoute as ScreenRoute || 'album-detail',
                    featuredTrack.albumSlug
                  )
                }
              >
                <Text style={styles.heroSecondaryText}>
                  {homeConfig.secondaryButtonText === 'View LP' ? 'View Album' : (homeConfig.secondaryButtonText || 'View Album')}
                </Text>
              </TouchableOpacity>
            </View>
          </LinearGradient>
        </View>
      )}

      {(trendingLoading || displayedTrending.length > 0) && (<>
        {/* Trending Tracks Section - Filtered strictly by is_trending = true */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Text style={styles.sectionTitle}>Trending Devotional & Sufi</Text>
            <View style={styles.trendingBadge}>
              <Text style={styles.trendingBadgeText}>LATEST</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={() => onNavigate('songs')}
            style={styles.seeAllRow}
          >
            <Text style={styles.seeAllText}>Explore</Text>
            <ChevronRight size={14} color="#D9A441" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {trendingLoading ? [0, 1, 2].map((item) => <HorizontalCardSkeleton key={item} width={trackCardWidth} />) : displayedTrending.map((track) => {
            const isThisPlaying = currentTrack.id === track.id && isPlaying;
            return (
              <TouchableOpacity
                key={track.id}
                style={[styles.trackCard, { width: trackCardWidth }]}
                activeOpacity={0.8}
                onPress={() => onPlayTrack(track)}
              >
                <View style={[styles.trackCoverWrapper, { width: trackCardWidth, height: trackCardWidth }]}>
                  <Image
                    source={resolveImage(track.coverArt)}
                    style={styles.trackCover}
                  />
                  <View style={styles.playOverlayBadge}>
                    {isThisPlaying ? (
                      <Pause size={14} color="#0B0B0E" />
                    ) : (
                      <Play size={14} color="#0B0B0E" style={{ marginLeft: 2 }} />
                    )}
                  </View>
                </View>
                <Text style={styles.trackCardTitle} numberOfLines={1}>
                  {track.title}
                </Text>
                <Text style={styles.trackCardArtist} numberOfLines={1}>
                  {track.artistDisplay}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </>)}

      {(albumsLoading || displayedAlbums.length > 0) && (<>
        {/* Studio Albums Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Albums</Text>
          <TouchableOpacity
            onPress={() => onNavigate('albums')}
            style={styles.seeAllRow}
          >
            <Text style={styles.seeAllText}>All Albums</Text>
            <ChevronRight size={14} color="#D9A441" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {albumsLoading ? [0, 1, 2].map((item) => <HorizontalCardSkeleton key={item} kind="album" width={albumCardWidth} />) : displayedAlbums.map((album) => (
            <TouchableOpacity
              key={album.id}
              style={[styles.albumCard, { width: albumCardWidth }]}
              activeOpacity={0.8}
              onPress={() => onNavigate('album-detail', album.slug)}
            >
              <Image
                source={resolveImage(album.coverArt)}
                style={[styles.albumCover, { width: albumCardWidth, height: albumCoverHeight }]}
                resizeMode="cover"
              />
              <Text style={styles.albumTitle} numberOfLines={1}>
                {album.title}
              </Text>
              <Text style={styles.albumMeta} numberOfLines={1}>
                {joinMeta(`${album.songCount} ${album.songCount === 1 ? 'Track' : 'Tracks'}`, album.genre)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </>)}

      {(artistsLoading || displayedArtists.length > 0) && (<>
        {/* Verified Artists & Composers */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Studio Artists & Vocalists</Text>
          <TouchableOpacity
            onPress={() => onNavigate('artists')}
            style={styles.seeAllRow}
          >
            <Text style={styles.seeAllText}>View Roster</Text>
            <ChevronRight size={14} color="#D9A441" />
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalScroll}
        >
          {artistsLoading ? [0, 1, 2].map((item) => <HorizontalCardSkeleton key={item} kind="artist" />) : displayedArtists.map((artist) => (
            <TouchableOpacity
              key={artist.id}
              style={styles.artistCard}
              activeOpacity={0.8}
              onPress={() => onNavigate('artist-detail', artist.slug)}
            >
              <Image
                source={resolveImage(artist.avatar)}
                style={styles.artistAvatar}
              />
              <Text style={styles.artistName} numberOfLines={1}>
                {artist.name}
              </Text>
              <Text style={styles.artistRole} numberOfLines={1}>
                {artist.role}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </>)}

      {/* Studio Capabilities Card */}
      {/* <View style={styles.servicesBanner}>
        <View style={styles.serviceIconPill}>
          <Sliders size={18} color="#D9A441" />
        </View>
        <Text style={styles.servicesTitle}>Dolby Atmos Mastering & Production</Text>
        <Text style={styles.servicesSubtitle}>
          From sacred acoustic recording in Studio A to 150+ worldwide DSP stores.
        </Text>
        <TouchableOpacity
          style={styles.servicesBtn}
          onPress={() => onNavigate('services')}
          activeOpacity={0.8}
        >
          <Text style={styles.servicesBtnText}>Explore Studio Services</Text>
          <ChevronRight size={16} color="#D9A441" />
        </TouchableOpacity>
      </View> */}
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  headerSkeleton: {
    width: 190,
    height: 38,
    borderRadius: 12,
  },
  heroSkeleton: {
    height: 330,
    borderRadius: 22,
    marginHorizontal: 16,
    overflow: 'hidden',
  },
  heroSkeletonArtwork: {
    width: '100%',
    height: '100%',
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#D9A441',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 38,
    height: 38,
    borderRadius: 8,
  },
  studioSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D9A441',
    letterSpacing: 1,
  },
  studioTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FAFAFA',
    letterSpacing: -0.3,
  },
  quickActionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(217, 164, 65, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(217, 164, 65, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D9A441',
  },
  heroCard: {
    marginHorizontal: 16,
    height: 260,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#18181D',
    marginBottom: 24,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    padding: 20,
    justifyContent: 'flex-end',
  },
  heroBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  spotlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  spotlightText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D9A441',
    letterSpacing: 0.8,
  },
  heroYear: {
    fontSize: 12,
    color: '#A1A1AA',
    fontWeight: '600',
  },
  heroTrackTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroArtist: {
    fontSize: 13,
    color: '#D4D4D8',
    marginTop: 4,
    marginBottom: 16,
  },
  heroButtonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  heroPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#D9A441',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
  },
  heroPrimaryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0B0B0E',
  },
  heroSecondaryBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSecondaryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FAFAFA',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  trendingBadge: {
    backgroundColor: 'rgba(217, 164, 65, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(217, 164, 65, 0.4)',
  },
  trendingBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#D9A441',
    letterSpacing: 0.5,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAFAFA',
    letterSpacing: -0.2,
  },
  seeAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  seeAllText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D9A441',
  },
  horizontalScroll: {
    paddingHorizontal: 16,
    gap: 12,
    marginBottom: 20,
  },
  trackCard: {
    width: 130,
  },
  trackCoverWrapper: {
    width: 130,
    height: 130,
    borderRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#1E1E24',
  },
  trackCover: {
    width: '100%',
    height: '100%',
  },
  playOverlayBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D9A441',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 4,
  },
  trackCardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
    marginTop: 8,
  },
  trackCardArtist: {
    fontSize: 11,
    color: '#A1A1AA',
    marginTop: 2,
  },
  albumCard: {
    width: 216,
  },
  albumCover: {
    width: 216,
    height: 104,
    borderRadius: 16,
    backgroundColor: '#1E1E24',
  },
  albumTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
    marginTop: 8,
  },
  albumMeta: {
    fontSize: 11,
    color: '#A1A1AA',
    marginTop: 2,
  },
  artistCard: {
    width: 90,
    alignItems: 'center',
  },
  artistAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E1E24',
  },
  artistName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FAFAFA',
    marginTop: 8,
    textAlign: 'center',
  },
  artistRole: {
    fontSize: 10,
    color: '#A1A1AA',
    marginTop: 2,
    textAlign: 'center',
  },
  servicesBanner: {
    marginHorizontal: 16,
    marginTop: 10,
    marginBottom: 20,
    backgroundColor: '#141419',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  serviceIconPill: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  servicesTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FAFAFA',
  },
  servicesSubtitle: {
    fontSize: 12,
    color: '#A1A1AA',
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 14,
  },
  servicesBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  servicesBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#D9A441',
  },
});
