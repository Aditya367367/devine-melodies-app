import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Play, Pause, SkipForward, X } from 'lucide-react-native';
import { Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';

interface FloatingMiniPlayerProps {
  track: Track;
  isPlaying: boolean;
  progressPercent: number;
  progressSeconds: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onExpand: () => void;
  onClose: () => void;
}

export const FloatingMiniPlayer: React.FC<FloatingMiniPlayerProps> = ({
  track,
  isPlaying,
  progressPercent,
  progressSeconds,
  onTogglePlay,
  onNext,
  onExpand,
  onClose,
}) => {
  const elapsedMinutes = Math.floor(progressSeconds / 60);
  const elapsedSeconds = Math.max(0, progressSeconds % 60).toString().padStart(2, '0');

  return (
    <View style={styles.dockWrapper}>
      {/* Progress line */}
      <View style={styles.progressTrack}>
        <View
          style={[styles.progressFill, { width: `${Math.min(100, Math.max(0, progressPercent))}%` }]}
        />
      </View>

      <View style={styles.row}>
        {/* Tapping cover or text => expand to Now Playing */}
        <Pressable style={styles.metaArea} onPress={onExpand}>
          <Image source={resolveImage(track.coverArt)} style={styles.cover} />
          <View style={styles.textCol}>
            <Text style={styles.title} numberOfLines={1}>{track.title}</Text>
            <View style={styles.detailRow}>
              <Text style={styles.artist} numberOfLines={1}>{track.artistDisplay}</Text>
              <Text style={styles.time}>{elapsedMinutes}:{elapsedSeconds}{track.durationFormatted ? ` / ${track.durationFormatted}` : ''}</Text>
            </View>
          </View>
        </Pressable>

        {/* Controls — each is a separate independent touchable */}
        <TouchableOpacity
          onPress={onTogglePlay}
          style={styles.playBtn}
          activeOpacity={0.6}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          {isPlaying
            ? <Pause size={18} color="#0B0B0E" />
            : <Play size={18} color="#0B0B0E" style={{ marginLeft: 2 }} />
          }
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onNext}
          style={styles.iconBtn}
          activeOpacity={0.6}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <SkipForward size={20} color="#D4D4D8" />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onClose}
          style={styles.iconBtn}
          activeOpacity={0.6}
          hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
        >
          <X size={18} color="#71717A" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dockWrapper: {
    marginHorizontal: 10,
    marginBottom: 6,
    borderRadius: 16,
    backgroundColor: '#1C1C24',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
    elevation: 8,
  },
  progressTrack: {
    height: 2.5,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#D9A441',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  metaArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
  },
  cover: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#27272A',
  },
  textCol: {
    flex: 1,
    marginLeft: 10,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  artist: {
    flex: 1,
    fontSize: 11,
    color: '#A1A1AA',
    marginTop: 1,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 1,
  },
  time: {
    color: '#D9A441',
    fontSize: 10,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  playBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#D9A441',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  iconBtn: {
    padding: 6,
  },
});
