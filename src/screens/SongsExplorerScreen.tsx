import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  ScrollView,
} from 'react-native';
import { Search, Play, Pause, Filter, X, Music2 } from 'lucide-react-native';
import { Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useSongs } from '../hooks/useSongs';
import { useArtists } from '../hooks/useArtists';
import { useAlbums } from '../hooks/useAlbums';
import { useLanguages } from '../hooks/useLanguages';
import { useDebounce } from '../hooks/useDebounce';
import { ListRowSkeleton } from '../components/Skeleton';
import { useResponsiveLayout } from '../utils/responsive';
import { joinMeta } from '../utils/format';

interface SongsExplorerScreenProps {
  tracks?: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
}

const CARD_GAP = 10;

const GENRE_CARDS = [
  { name: 'Sufi Fusion', color: '#E85D3A', image: require('../../assets/images/album_sufi_horizons_1795070591961.jpg') },
  { name: 'Devotional', color: '#8B5CF6', image: require('../../assets/images/album_sacred_resonance_1795070598832.jpg') },
  { name: 'Ambient Raga', color: '#059669', image: require('../../assets/images/album_ethereal_echoes_1795070591358.jpg') },
  { name: 'Cinematic', color: '#2563EB', image: require('../../assets/images/cinema_studio_sessions_1795070592290.jpg') },
  { name: 'Meditative', color: '#D97706', image: require('../../assets/images/album_sacred_resonance_1795070598832.jpg') },
  { name: 'Sufi', color: '#EC4899', image: require('../../assets/images/album_sufi_horizons_1795070591961.jpg') },
];

export const SongsExplorerScreen: React.FC<SongsExplorerScreenProps> = ({
  tracks: propTracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
}) => {
  const { contentWidth, isCompactMobile } = useResponsiveLayout();
  const genreColumns = contentWidth >= 680 ? 3 : 2;
  const genreCardWidth = Math.floor(
    (contentWidth - 32 - CARD_GAP * (genreColumns - 1)) / genreColumns
  );
  const genreCardHeight = isCompactMobile ? 60 : 66;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>();
  const [selectedLanguageSlug, setSelectedLanguageSlug] = useState<string | undefined>();
  const [selectedArtistSlug, setSelectedArtistSlug] = useState<string | undefined>();
  const [selectedAlbumSlug, setSelectedAlbumSlug] = useState<string | undefined>();
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 500);

  const { languages } = useLanguages();
  const { artists } = useArtists();
  const { albums } = useAlbums();

  const selectedLanguageName = useMemo(
    () => languages.find((l) => l.slug === selectedLanguageSlug)?.name,
    [languages, selectedLanguageSlug],
  );
  const selectedArtistName = useMemo(
    () => artists.find((a) => a.slug === selectedArtistSlug)?.name,
    [artists, selectedArtistSlug],
  );
  const selectedAlbumName = useMemo(
    () => albums.find((a) => a.slug === selectedAlbumSlug)?.title,
    [albums, selectedAlbumSlug],
  );

  const { songs: apiSongs, loading, loadingMore, loadMore, totalCount, currentPage, totalPages } = useSongs({
    genre: selectedGenre,
    language: selectedLanguageName,
    artist: selectedArtistSlug,
    album: selectedAlbumSlug,
    search: debouncedSearch || undefined,
  });

  const displayTracks = apiSongs && apiSongs.length > 0 ? apiSongs : propTracks || [];

  const activeFilterCount =
    (selectedLanguageSlug ? 1 : 0) +
    (selectedArtistSlug ? 1 : 0) +
    (selectedAlbumSlug ? 1 : 0);

  const isFiltering = !!selectedGenre || !!debouncedSearch || activeFilterCount > 0;

  const clearAllFilters = () => {
    setSelectedGenre(undefined);
    setSelectedLanguageSlug(undefined);
    setSelectedArtistSlug(undefined);
    setSelectedAlbumSlug(undefined);
    setSearchQuery('');
  };

  const handleGenreSelect = (genreName: string) => {
    setSelectedGenre(prev => prev === genreName ? undefined : genreName);
  };

  const renderGenreGrid = () => (
    <View style={styles.genreGrid}>
      {GENRE_CARDS.map((genre) => {
        const isSelected = selectedGenre === genre.name;
        return (
          <TouchableOpacity
            key={genre.name}
            style={[
              styles.genreCard,
              {
                borderColor: genre.color,
                width: genreCardWidth,
                height: genreCardHeight,
              },
              isSelected && styles.genreCardSelected,
            ]}
            activeOpacity={0.8}
            onPress={() => handleGenreSelect(genre.name)}
          >
            <ImageBackground source={genre.image} style={styles.genreCardImage} imageStyle={styles.genreCardImageContent}>
              <View style={[styles.genreCardOverlay, { backgroundColor: genre.color }]} />
              <Text style={styles.genreCardText} numberOfLines={2}>{genre.name}</Text>
            </ImageBackground>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderTrackItem = ({ item, index }: { item: Track; index: number }) => {
    const isThisPlaying = currentTrack.id === item.id && isPlaying;
    const serialNum = index + 1;
    return (
      <TouchableOpacity
        style={styles.trackItem}
        activeOpacity={0.7}
        onPress={() => onPlayTrack(item)}
      >
        <Text style={styles.trackIndex}>
          {serialNum < 10 ? `0${serialNum}` : serialNum}
        </Text>

        <Image source={resolveImage(item.coverArt)} style={styles.trackThumb} />

        <View style={styles.trackMeta}>
          <Text
            style={[styles.trackTitle, isThisPlaying && { color: '#D9A441' }]}
            numberOfLines={1}
          >
            {item.title}
          </Text>
          <Text style={styles.trackArtist} numberOfLines={1}>
            {joinMeta(item.artistDisplay, item.genre)}
          </Text>
        </View>

        <Text style={styles.durationText}>{item.durationFormatted}</Text>

        <View style={[styles.playActionBtn, isThisPlaying && styles.activePlayActionBtn]}>
          {isThisPlaying ? (
            <Pause size={14} color="#0B0B0E" />
          ) : (
            <Play size={14} color={isThisPlaying ? '#0B0B0E' : '#D9A441'} style={{ marginLeft: 2 }} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Songs Explorer</Text>
            <Text style={styles.headerSubtitle}>
              {totalCount} tracks catalogued
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, activeFilterCount > 0 && styles.filterBtnActive]}
            onPress={() => setFilterModalVisible(true)}
            activeOpacity={0.7}
          >
            <Filter size={16} color={activeFilterCount > 0 ? '#0B0B0E' : '#A1A1AA'} />
            {activeFilterCount > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Search size={18} color="#71717A" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by track, singer, or album..."
          placeholderTextColor="#71717A"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <X size={16} color="#71717A" />
          </TouchableOpacity>
        )}
      </View>

      {/* Genre Grid - only show when not filtering */}
      {!isFiltering && renderGenreGrid()}

      {/* Active Genre Chip */}
      {selectedGenre && (
        <View style={styles.activeFiltersRow}>
          <TouchableOpacity
            style={[styles.filterTag, { backgroundColor: GENRE_CARDS.find(g => g.name === selectedGenre)?.color || '#D9A441', borderColor: 'transparent' }]}
            onPress={() => setSelectedGenre(undefined)}
          >
            <Text style={[styles.filterTagText, { color: '#FFF' }]}>{selectedGenre}</Text>
            <X size={12} color="#FFF" />
          </TouchableOpacity>
        </View>
      )}

      {/* Active Filter Tags */}
      {activeFilterCount > 0 && (
        <View style={styles.activeFiltersRow}>
          {selectedLanguageName && (
            <TouchableOpacity
              style={styles.filterTag}
              onPress={() => setSelectedLanguageSlug(undefined)}
            >
              <Text style={styles.filterTagText}>{selectedLanguageName}</Text>
              <X size={12} color="#D9A441" />
            </TouchableOpacity>
          )}
          {selectedArtistName && (
            <TouchableOpacity
              style={styles.filterTag}
              onPress={() => setSelectedArtistSlug(undefined)}
            >
              <Text style={styles.filterTagText}>{selectedArtistName}</Text>
              <X size={12} color="#D9A441" />
            </TouchableOpacity>
          )}
          {selectedAlbumName && (
            <TouchableOpacity
              style={styles.filterTag}
              onPress={() => setSelectedAlbumSlug(undefined)}
            >
              <Text style={styles.filterTagText}>{selectedAlbumName}</Text>
              <X size={12} color="#D9A441" />
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.clearAllBtn} onPress={clearAllFilters}>
            <Text style={styles.clearAllText}>Clear all</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Results count when filtering */}
      {isFiltering && !loading && (
        <View style={styles.resultsBar}>
          <Music2 size={14} color="#71717A" />
          <Text style={styles.resultsText}>{displayTracks.length} results</Text>
        </View>
      )}
    </>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={loading ? [] : displayTracks}
        keyExtractor={(item) => item.id}
        renderItem={renderTrackItem}
        ListHeaderComponent={renderHeader() ?? undefined}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={loading ? <View style={styles.skeletonList}>{[0, 1, 2, 3, 4].map((item) => <ListRowSkeleton key={item} />)}</View> : (
          <View style={styles.emptyState}><Text style={styles.emptyStateText}>No songs found for these filters.</Text></View>
        )}
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.skeletonList}>{[0, 1].map((item) => <ListRowSkeleton key={item} />)}</View>
          ) : !loading && displayTracks.length > 0 && currentPage >= totalPages ? (
            <View style={styles.endOfList}><View style={styles.endOfListLine} /><Text style={styles.endOfListText}>You’ve reached the end</Text><View style={styles.endOfListLine} /></View>
          ) : undefined
        }
      />

      {/* Filter Modal for Language, Artist & Album */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filters</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <X size={22} color="#FAFAFA" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Language Filter */}
              <Text style={styles.filterSectionTitle}>Language</Text>
              <TouchableOpacity
                style={[styles.filterOption, !selectedLanguageSlug && styles.filterOptionActive]}
                onPress={() => setSelectedLanguageSlug(undefined)}
              >
                <Text style={[styles.filterOptionText, !selectedLanguageSlug && styles.filterOptionTextActive]}>
                  All Languages
                </Text>
              </TouchableOpacity>
              {languages.map((lang) => (
                <TouchableOpacity
                  key={lang.id}
                  style={[styles.filterOption, selectedLanguageSlug === lang.slug && styles.filterOptionActive]}
                  onPress={() => setSelectedLanguageSlug(lang.slug)}
                >
                  <Text style={[styles.filterOptionText, selectedLanguageSlug === lang.slug && styles.filterOptionTextActive]}>
                    {lang.name}
                  </Text>
                </TouchableOpacity>
              ))}

              {/* Artist Filter */}
              <Text style={[styles.filterSectionTitle, { marginTop: 20 }]}>Artist</Text>
              <TouchableOpacity
                style={[styles.filterOption, !selectedArtistSlug && styles.filterOptionActive]}
                onPress={() => setSelectedArtistSlug(undefined)}
              >
                <Text style={[styles.filterOptionText, !selectedArtistSlug && styles.filterOptionTextActive]}>
                  All Artists
                </Text>
              </TouchableOpacity>
              {artists.map((artist) => (
                <TouchableOpacity
                  key={artist.id || artist.slug}
                  style={[styles.filterOption, selectedArtistSlug === artist.slug && styles.filterOptionActive]}
                  onPress={() => setSelectedArtistSlug(artist.slug)}
                >
                  <Text style={[styles.filterOptionText, selectedArtistSlug === artist.slug && styles.filterOptionTextActive]}>
                    {artist.name}
                  </Text>
                </TouchableOpacity>
              ))}

              {/* Album Filter */}
              <Text style={[styles.filterSectionTitle, { marginTop: 20 }]}>Album</Text>
              <TouchableOpacity
                style={[styles.filterOption, !selectedAlbumSlug && styles.filterOptionActive]}
                onPress={() => setSelectedAlbumSlug(undefined)}
              >
                <Text style={[styles.filterOptionText, !selectedAlbumSlug && styles.filterOptionTextActive]}>
                  All Albums
                </Text>
              </TouchableOpacity>
              {albums.map((album) => (
                <TouchableOpacity
                  key={album.id || album.slug}
                  style={[styles.filterOption, selectedAlbumSlug === album.slug && styles.filterOptionActive]}
                  onPress={() => setSelectedAlbumSlug(album.slug)}
                >
                  <Text style={[styles.filterOptionText, selectedAlbumSlug === album.slug && styles.filterOptionTextActive]}>
                    {album.title}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.resetBtn} onPress={clearAllFilters}>
                <Text style={styles.resetBtnText}>Reset All</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  filterBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtnActive: {
    backgroundColor: '#D9A441',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#FFF',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#141419',
    marginHorizontal: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  searchInput: {
    flex: 1,
    color: '#FAFAFA',
    fontSize: 13,
    padding: 0,
  },
  // Genre Grid (Spotify-like)
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: CARD_GAP,
    marginTop: 16,
    marginBottom: 8,
  },
  genreCard: {
    height: 72,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  genreCardSelected: {
    borderWidth: 2,
    borderColor: '#FAFAFA',
  },
  genreCardImage: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  genreCardImageContent: {
    borderRadius: 11,
  },
  genreCardOverlay: {
    ...StyleSheet.absoluteFill,
    opacity: 0.5,
  },
  genreCardText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#FFFFFF',
    padding: 10,
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  activeFiltersRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 8,
    marginTop: 8,
    marginBottom: 4,
  },
  filterTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(217, 164, 65, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(217, 164, 65, 0.3)',
  },
  filterTagText: {
    fontSize: 12,
    color: '#D9A441',
    fontWeight: '600',
  },
  clearAllBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  clearAllText: {
    fontSize: 11,
    color: '#71717A',
    textDecorationLine: 'underline',
  },
  resultsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 12,
    color: '#71717A',
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 110,
  },
  skeletonList: {
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 42,
  },
  emptyStateText: {
    color: '#71717A',
    fontSize: 13,
  },
  endOfList: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  endOfListLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  endOfListText: {
    color: '#71717A',
    fontSize: 11,
    fontWeight: '600',
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  trackIndex: {
    width: 26,
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#52525B',
  },
  trackThumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#1E1E24',
    marginRight: 12,
  },
  trackMeta: {
    flex: 1,
    marginRight: 8,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  trackArtist: {
    fontSize: 11,
    color: '#71717A',
    marginTop: 2,
  },
  durationText: {
    fontSize: 11,
    color: '#71717A',
    marginRight: 12,
  },
  playActionBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePlayActionBtn: {
    backgroundColor: '#D9A441',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#141419',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
    maxHeight: '75%',
    paddingBottom: 30,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FAFAFA',
  },
  modalBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  filterSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A1A1AA',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  filterOption: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginBottom: 4,
  },
  filterOptionActive: {
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
  },
  filterOptionText: {
    fontSize: 14,
    color: '#A1A1AA',
  },
  filterOptionTextActive: {
    color: '#D9A441',
    fontWeight: '700',
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
  },
  resetBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#A1A1AA',
  },
  applyBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#D9A441',
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0B0B0E',
  },
});
