import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { colors } from '../theme';
import { Disc, ChevronRight, Disc3 } from 'lucide-react-native';
import { Album, ScreenRoute } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { SkeletonBlock } from '../components/Skeleton';
import { useResponsiveLayout } from '../utils/responsive';
import { joinMeta } from '../utils/format';

interface AlbumsDirectoryScreenProps {
  albums?: Album[];
  loading?: boolean;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const AlbumsDirectoryScreen: React.FC<AlbumsDirectoryScreenProps> = ({
  albums: propAlbums,
  loading = false,
  onNavigate,
}) => {
  const displayedAlbums = propAlbums || [];
  const { contentWidth, isCompactMobile } = useResponsiveLayout();
  const numColumns = contentWidth >= 680 ? 2 : 1;
  const isTwoCol = numColumns === 2;
  const coverWidth = isCompactMobile ? 116 : isTwoCol ? 132 : 138;
  const coverHeight = isCompactMobile ? 76 : 84;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Albums</Text>
        <Text style={styles.headerSubtitle}>
          Complete studio albums collection
        </Text>
      </View>

      {loading ? (
        <View style={styles.skeletonGrid}>
          {[0, 1, 2, 3].map((item) => (
            <View
              key={item}
              style={[
                styles.skeletonCard,
                isTwoCol && styles.skeletonCardHalf,
              ]}
            >
              <SkeletonBlock
                style={[
                  styles.skeletonArtwork,
                  { width: coverWidth, height: coverHeight },
                ]}
              />
              <View style={styles.skeletonBody}>
                <SkeletonBlock style={styles.skeletonTitle} />
                <SkeletonBlock style={styles.skeletonSubtitle} />
                <SkeletonBlock style={styles.skeletonMeta} />
              </View>
            </View>
          ))}
        </View>
      ) : (
        <FlatList
          key={`albums-cols-${numColumns}`}
          data={displayedAlbums}
          numColumns={numColumns}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={isTwoCol ? styles.columnWrapper : undefined}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <EmptyState
              icon={<Disc3 size={36} color={colors.textMuted} />}
              title="No albums yet"
              body="New releases will appear here."
            />
          }
          initialNumToRender={8}
          windowSize={5}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.albumCard, isTwoCol && styles.albumCardHalf]}
              activeOpacity={0.8}
              onPress={() => onNavigate('album-detail', item.slug)}
              accessibilityRole="button"
              accessibilityLabel={`Open ${item.title} by ${item.primaryArtist}`}
            >
              <View
                style={[
                  styles.coverWrap,
                  { width: coverWidth, height: coverHeight },
                ]}
              >
                <Image
                  source={resolveImage(item.coverArt)}
                  style={styles.albumCover}
                  resizeMode="cover"
                />
                {!!item.releaseYear && (
                  <View style={styles.yearBadge}>
                    <Text style={styles.yearBadgeText}>{item.releaseYear}</Text>
                  </View>
                )}
              </View>

              <View style={styles.cardBody}>
                <Text style={styles.albumTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.albumArtist} numberOfLines={1}>
                  {item.primaryArtist}
                </Text>
                <View style={styles.metaRow}>
                  <Disc size={11} color="#D9A441" />
                  <Text style={styles.metaText} numberOfLines={1}>
                    {joinMeta(`${item.songCount} ${item.songCount === 1 ? 'track' : 'tracks'}`, item.genre)}
                  </Text>
                </View>
              </View>

              <ChevronRight size={16} color="#71717A" style={styles.arrow} />
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FAFAFA',
    letterSpacing: -0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#71717A',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  skeletonCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 16,
    backgroundColor: '#141419',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginBottom: 10,
  },
  skeletonCardHalf: {
    width: '48.8%',
  },
  skeletonArtwork: {
    borderRadius: 12,
  },
  skeletonBody: {
    flex: 1,
    marginLeft: 12,
  },
  skeletonTitle: {
    width: '72%',
    height: 13,
    borderRadius: 6,
  },
  skeletonSubtitle: {
    width: '50%',
    height: 11,
    borderRadius: 5,
    marginTop: 7,
  },
  skeletonMeta: {
    width: '62%',
    height: 10,
    borderRadius: 5,
    marginTop: 8,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  albumCard: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    marginBottom: 10,
    overflow: 'hidden',
    borderRadius: 16,
    backgroundColor: '#141419',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  albumCardHalf: {
    width: '48.8%',
  },
  coverWrap: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1E1E24',
  },
  albumCover: {
    width: '100%',
    height: '100%',
  },
  yearBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(11, 11, 14, 0.8)',
  },
  yearBadgeText: {
    color: '#FAFAFA',
    fontSize: 9,
    fontWeight: '800',
  },
  cardBody: {
    flex: 1,
    marginLeft: 12,
    marginRight: 6,
    justifyContent: 'center',
  },
  albumTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  albumArtist: {
    fontSize: 12,
    color: '#A1A1AA',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 7,
  },
  metaText: {
    flex: 1,
    fontSize: 11,
    color: '#71717A',
  },
  arrow: {
    marginRight: 4,
  },
});
