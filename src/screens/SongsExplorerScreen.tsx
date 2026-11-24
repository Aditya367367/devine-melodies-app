import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Search, Play, Pause, Disc, Filter } from 'lucide-react-native';
import { Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { useSongs } from '../hooks/useSongs';

interface SongsExplorerScreenProps {
  tracks?: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
}

const GENRES = ['All', 'Sufi Fusion', 'Devotional', 'Ambient Raga', 'Cinematic', 'Meditative'];

export const SongsExplorerScreen: React.FC<SongsExplorerScreenProps> = ({
  tracks: propTracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');

  const { songs: apiSongs, loading, totalCount } = useSongs({
    genre: selectedGenre !== 'All' ? selectedGenre : undefined,
    search: searchQuery ? searchQuery.trim() : undefined,
  });

  // Source list: apiSongs (with fallback to propTracks)
  const sourceTracks = (apiSongs && apiSongs.length > 0) ? apiSongs : (propTracks || []);

  const filteredTracks = sourceTracks.filter((trk) => {
    const matchesSearch =
      !searchQuery ||
      trk.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trk.artistDisplay.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trk.albumTitle.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre =
      selectedGenre === 'All' ||
      trk.genre.toLowerCase().includes(selectedGenre.toLowerCase());
    return matchesSearch && matchesGenre;
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Songs Explorer</Text>
        <Text style={styles.headerSubtitle}>
          {filteredTracks.length} tracks catalogued
        </Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBox}>
        <Search size={18} color="#71717A" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by track, singer, or ISRC..."
          placeholderTextColor="#71717A"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Genre Filter Pills */}
      <View style={styles.genreRow}>
        <FlatList
          data={GENRES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          renderItem={({ item }) => {
            const isSelected = item === selectedGenre;
            return (
              <TouchableOpacity
                style={[styles.genrePill, isSelected && styles.activeGenrePill]}
                onPress={() => setSelectedGenre(item)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.genreText,
                    isSelected && styles.activeGenreText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Track List */}
      <FlatList
        data={filteredTracks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => {
          const isThisPlaying = currentTrack.id === item.id && isPlaying;
          return (
            <TouchableOpacity
              style={styles.trackItem}
              activeOpacity={0.7}
              onPress={() => onPlayTrack(item)}
            >
              <Text style={styles.trackIndex}>
                {index < 9 ? `0${index + 1}` : index + 1}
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
                <Text style={styles.trackArtist} numberOfLines={1}>
                  {item.artistDisplay} · {item.genre}
                </Text>
              </View>

              <Text style={styles.durationText}>{item.durationFormatted}</Text>

              <View
                style={[
                  styles.playActionBtn,
                  isThisPlaying && styles.activePlayActionBtn,
                ]}
              >
                {isThisPlaying ? (
                  <Pause size={14} color="#0B0B0E" />
                ) : (
                  <Play
                    size={14}
                    color={isThisPlaying ? '#0B0B0E' : '#D9A441'}
                    style={{ marginLeft: 2 }}
                  />
                )}
              </View>
            </TouchableOpacity>
          );
        }}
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
    paddingBottom: 12,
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
  genreRow: {
    marginVertical: 14,
  },
  genrePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  activeGenrePill: {
    backgroundColor: '#D9A441',
    borderColor: '#D9A441',
  },
  genreText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#A1A1AA',
  },
  activeGenreText: {
    color: '#0B0B0E',
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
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
});
