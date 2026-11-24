import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { Disc, ChevronRight } from 'lucide-react-native';
import { Album, ScreenRoute } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useAlbums } from '../hooks/useAlbums';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

interface AlbumsDirectoryScreenProps {
  albums?: Album[];
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const AlbumsDirectoryScreen: React.FC<AlbumsDirectoryScreenProps> = ({
  albums: propAlbums,
  onNavigate,
}) => {
  const { albums: apiAlbums, loading } = useAlbums();
  const displayedAlbums = (apiAlbums && apiAlbums.length > 0) ? apiAlbums : (propAlbums || []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Studio LPs & EPs</Text>
        <Text style={styles.headerSubtitle}>
          Complete studio albums mastered at 96kHz / 24-bit
        </Text>
      </View>

      <FlatList
        data={displayedAlbums}
        numColumns={2}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.albumCard}
            activeOpacity={0.8}
            onPress={() => onNavigate('album-detail', item.slug)}
          >
            <Image
              source={resolveImage(item.coverArt)}
              style={styles.albumCover}
            />
            <Text style={styles.albumTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.albumArtist} numberOfLines={1}>
              {item.primaryArtist}
            </Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaText}>{item.releaseYear}</Text>
              <Text style={styles.metaDot}>·</Text>
              <Text style={styles.metaText}>{item.songCount} tracks</Text>
            </View>
          </TouchableOpacity>
        )}
      />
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
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  albumCard: {
    width: CARD_WIDTH,
  },
  albumCover: {
    width: CARD_WIDTH,
    height: CARD_WIDTH,
    borderRadius: 18,
    backgroundColor: '#1E1E24',
  },
  albumTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
    marginTop: 8,
  },
  albumArtist: {
    fontSize: 11,
    color: '#A1A1AA',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  metaText: {
    fontSize: 10,
    color: '#71717A',
  },
  metaDot: {
    fontSize: 10,
    color: '#52525B',
  },
});
