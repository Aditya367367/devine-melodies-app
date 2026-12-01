import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { Disc, ChevronRight } from 'lucide-react-native';
import { Album, ScreenRoute } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { SkeletonBlock } from '../components/Skeleton';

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

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Albums</Text>
        <Text style={styles.headerSubtitle}>
          Complete studio albums collection
        </Text>
      </View>

      {loading ? <View style={styles.skeletonGrid}>{[0, 1, 2, 3].map((item) => (
        <View key={item} style={styles.skeletonCard}><SkeletonBlock style={styles.skeletonArtwork} /><SkeletonBlock style={styles.skeletonTitle} /><SkeletonBlock style={styles.skeletonMeta} /></View>
      ))}</View> : <FlatList
        data={displayedAlbums}
        numColumns={2}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        windowSize={5}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.albumCard}
            activeOpacity={0.8}
            onPress={() => onNavigate('album-detail', item.slug)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${item.title} by ${item.primaryArtist}`}
          >
            <View style={styles.coverWrap}>
              <Image
                source={resolveImage(item.coverArt)}
                style={styles.albumCover}
              />
              <View style={styles.yearBadge}>
                <Text style={styles.yearBadgeText}>{item.releaseYear}</Text>
              </View>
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
                <Text style={styles.metaText}>{item.songCount} tracks</Text>
                <ChevronRight size={14} color="#71717A" style={styles.arrow} />
              </View>
            </View>
          </TouchableOpacity>
        )}
      />}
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
    paddingBottom: 16,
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
  skeletonCard: { width: '48%', marginBottom: 16 },
  skeletonArtwork: { width: '100%', aspectRatio: 1, borderRadius: 18 },
  skeletonTitle: { width: '78%', height: 13, borderRadius: 6, marginTop: 9 },
  skeletonMeta: { width: '58%', height: 10, borderRadius: 5, marginTop: 6 },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  albumCard: {
    width: '48%',
    overflow: 'hidden',
    borderRadius: 18,
    backgroundColor: '#141419',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  coverWrap: {
    position: 'relative',
  },
  albumCover: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#1E1E24',
  },
  yearBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(11, 11, 14, 0.78)',
  },
  yearBadgeText: {
    color: '#FAFAFA',
    fontSize: 9,
    fontWeight: '800',
  },
  cardBody: {
    paddingHorizontal: 11,
    paddingTop: 10,
    paddingBottom: 11,
  },
  albumTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  albumArtist: {
    fontSize: 11,
    color: '#A1A1AA',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 9,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.06)',
  },
  metaText: {
    fontSize: 10,
    color: '#71717A',
  },
  arrow: {
    marginLeft: 'auto',
  },
});
