import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { ShieldCheck, Play, Pause, Copy, Check } from 'lucide-react-native';
import { Track } from '../types/music';

interface CatalogueScreenProps {
  tracks: Track[];
  currentTrack: Track;
  isPlaying: boolean;
  onPlayTrack: (track: Track) => void;
}

export const CatalogueScreen: React.FC<CatalogueScreenProps> = ({
  tracks,
  currentTrack,
  isPlaying,
  onPlayTrack,
}) => {
  const [copiedIsrc, setCopiedIsrc] = useState<string | null>(null);

  const handleCopy = (isrc: string) => {
    setCopiedIsrc(isrc);
    setTimeout(() => setCopiedIsrc(null), 2000);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Master Catalogue</Text>
        <Text style={styles.headerSubtitle}>
          ISRC & Publishing Metadata Registry
        </Text>
      </View>

      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isThisPlaying = currentTrack.id === item.id && isPlaying;
          return (
            <View style={styles.catalogueCard}>
              <View style={styles.cardTop}>
                <View style={styles.titleCol}>
                  <Text style={styles.trackTitle}>{item.title}</Text>
                  <Text style={styles.artistName}>{item.artistDisplay}</Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.playBtn,
                    isThisPlaying && styles.activePlayBtn,
                  ]}
                  onPress={() => onPlayTrack(item)}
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
                </TouchableOpacity>
              </View>

              <View style={styles.metaGrid}>
                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>ISRC</Text>
                  <TouchableOpacity
                    style={styles.isrcRow}
                    onPress={() => handleCopy(item.isrc)}
                  >
                    <Text style={styles.isrcValue}>{item.isrc}</Text>
                    {copiedIsrc === item.isrc ? (
                      <Check size={12} color="#34D399" />
                    ) : (
                      <Copy size={12} color="#71717A" />
                    )}
                  </TouchableOpacity>
                </View>

                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>LABEL</Text>
                  <Text style={styles.metaValue}>{item.label}</Text>
                </View>

                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>RELEASE DATE</Text>
                  <Text style={styles.metaValue}>{item.releaseDate}</Text>
                </View>

                <View style={styles.metaItem}>
                  <Text style={styles.metaLabel}>FORMAT</Text>
                  <Text style={styles.metaValue}>24-bit / 96kHz</Text>
                </View>
              </View>
            </View>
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
    gap: 12,
  },
  catalogueCard: {
    backgroundColor: '#141419',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  titleCol: {
    flex: 1,
    marginRight: 10,
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  artistName: {
    fontSize: 12,
    color: '#A1A1AA',
    marginTop: 2,
  },
  playBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activePlayBtn: {
    backgroundColor: '#D9A441',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  metaItem: {
    width: '46%',
  },
  metaLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#71717A',
    letterSpacing: 0.8,
  },
  metaValue: {
    fontSize: 12,
    color: '#D4D4D8',
    marginTop: 2,
    fontWeight: '500',
  },
  isrcRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  isrcValue: {
    fontSize: 11,
    fontFamily: 'monospace',
    color: '#D9A441',
    fontWeight: '600',
  },
});
