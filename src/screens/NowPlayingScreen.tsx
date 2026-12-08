import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  Share,
} from 'react-native';
import {
  ChevronDown,
  Share2,
  Shuffle,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Radio,
  FileText,
  Sparkles,
} from 'lucide-react-native';
import { ScreenRoute, Track } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import Slider from '@react-native-community/slider';

interface NowPlayingScreenProps {
  track: Track;
  isPlaying: boolean;
  progressPercent: number;
  shuffle: boolean;
  repeat: boolean;
  onClose: () => void;
  onTogglePlay: () => void;
  onSeek: (percent: number) => void;
  onPrev: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({
  track,
  isPlaying,
  progressPercent,
  shuffle,
  repeat,
  onClose,
  onTogglePlay,
  onSeek,
  onPrev,
  onNext,
  onToggleShuffle,
  onToggleRepeat,
  onNavigate,
}) => {
  const { width } = useWindowDimensions();
  const artworkSize = Math.min(width - 56, 320);
  const [showLyrics, setShowLyrics] = useState(false);
  const [isDraggingTimeline, setIsDraggingTimeline] = useState(false);

  // Keep the native slider uncontrolled while the user drags it. This lets
  // the native view track the finger without React re-rendering per movement.
  // No progress-sync useEffect is needed here.
  const safeProgress = Math.max(0, Math.min(100, progressPercent || 0));
  const durationSec = Math.max(0, Number(track.durationSec) || 0);
  const currentSec = Math.floor((safeProgress / 100) * durationSec);
  const remainingSec = Math.max(0, durationSec - currentSec);

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Listen to "${track.title}" by ${track.artistDisplay} on Divine Melodies!`,
      });
    } catch (e) {
      // ignore
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.headerButton}>
          <ChevronDown size={26} color="#FAFAFA" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.headerSubtitle}>PLAYING FROM ALBUM</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {track.albumTitle}
          </Text>
        </View>

        <TouchableOpacity onPress={handleShare} style={styles.headerButton}>
          <Share2 size={20} color="#A1A1AA" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Album Artwork */}
        <View style={styles.artworkContainer}>
          <Image
            source={resolveImage(track.coverArt)}
            style={[styles.artwork, { width: artworkSize, height: artworkSize }]}
            resizeMode="cover"
          />
        </View>

        {/* Track Info & Metadata */}
        <View style={styles.trackInfoSection}>
          <View style={styles.badgeRow}>
            <View style={styles.badge}>
              <Radio size={12} color="#D9A441" />
              <Text style={styles.badgeText}>Dolby Atmos</Text>
            </View>
            <View style={styles.badgeSecondary}>
              <Text style={styles.badgeSecondaryText}>{track.genre}</Text>
            </View>
          </View>

          <Text style={styles.trackTitle}>{track.title}</Text>
          <TouchableOpacity
            onPress={() => onNavigate('artist-detail', track.artists[0]?.slug)}
          >
            <Text style={styles.artistName}>{track.artistDisplay}</Text>
          </TouchableOpacity>
        </View>

        {/* Draggable playback timeline */}
        <View style={styles.progressSection}>
          <Slider
            style={styles.timelineSlider}
            minimumValue={0}
            maximumValue={100}
            value={isDraggingTimeline ? undefined : safeProgress}
            minimumTrackTintColor="#D9A441"
            maximumTrackTintColor="rgba(255, 255, 255, 0.12)"
            thumbTintColor="#D9A441"
            disabled={durationSec <= 0}
            onSlidingStart={() => {
              // Pause React-controlled thumb updates for the duration of the drag.
              setIsDraggingTimeline(true);
            }}
            onSlidingComplete={(value) => {
              const target = Math.max(0, Math.min(100, value));
              onSeek(target); // Seek the player once, after the finger is released.
              setIsDraggingTimeline(false);
            }}
          />

          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(currentSec)}</Text>
            <Text style={styles.timeText}>-{formatTime(remainingSec)}</Text>
          </View>
        </View>

        {/* Playback Controls */}
        <View style={styles.controlsRow}>
          <TouchableOpacity onPress={onToggleShuffle} style={styles.auxButton}>
            <Shuffle
              size={20}
              color={shuffle ? '#D9A441' : '#71717A'}
            />
          </TouchableOpacity>

          <TouchableOpacity onPress={onPrev} style={styles.skipButton}>
            <SkipBack size={26} color="#FAFAFA" />
          </TouchableOpacity>

          <TouchableOpacity onPress={onTogglePlay} style={styles.mainPlayButton}>
            {isPlaying ? (
              <Pause size={30} color="#0B0B0E" />
            ) : (
              <Play size={30} color="#0B0B0E" style={{ marginLeft: 3 }} />
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={onNext} style={styles.skipButton}>
            <SkipForward size={26} color="#FAFAFA" />
          </TouchableOpacity>

          <TouchableOpacity onPress={onToggleRepeat} style={styles.auxButton}>
            <Repeat
              size={20}
              color={repeat ? '#D9A441' : '#71717A'}
            />
          </TouchableOpacity>
        </View>

        {/* Song Description Section (Admin entered) */}
        {(track.description || track.backstory) ? (
          <View style={styles.descriptionCard}>
            <View style={styles.descriptionHeader}>
              <Sparkles size={15} color="#D9A441" />
              <Text style={styles.descriptionTitle}>About this Track</Text>
            </View>
            <Text style={styles.descriptionText}>
              {track.description || track.backstory}
            </Text>
          </View>
        ) : null}

        {/* Lyrics / Backstory Toggle Card */}
        <View style={styles.lyricsCard}>
          <View style={styles.lyricsHeader}>
            <View style={styles.lyricsHeaderLeft}>
              <FileText size={16} color="#D9A441" />
              <Text style={styles.lyricsTitle}>Lyrics & Studio Notes</Text>
            </View>
            <TouchableOpacity onPress={() => setShowLyrics(!showLyrics)}>
              <Text style={styles.toggleLyricsText}>
                {showLyrics ? 'Collapse' : 'Expand'}
              </Text>
            </TouchableOpacity>
          </View>

          {showLyrics && track.lyrics && track.lyrics.length > 0 && (
            <View style={styles.lyricsBody}>
              {track.lyrics.map((line, idx) => (
                <Text
                  key={idx}
                  style={[
                    styles.lyricLine,
                    line.isChorus ? styles.chorusLine : null,
                  ]}
                >
                  {line.text}
                </Text>
              ))}
            </View>
          )}
        </View>

        {/* ISRC & Credits Footnote */}
        <View style={styles.creditsFooter}>
          <Text style={styles.creditsText}>ISRC: {track.isrc}</Text>
          <Text style={styles.creditsText}>
            Produced by {track.producerCredits} · {track.releaseYear} {track.label}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerButton: {
    padding: 8,
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '700',
    color: '#71717A',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E4E4E7',
    marginTop: 2,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  artworkContainer: {
    marginTop: 16,
    marginBottom: 24,
    borderRadius: 24,
    shadowColor: '#D9A441',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 28,
    elevation: 16,
  },
  artwork: {
    borderRadius: 24,
    backgroundColor: '#1C1C24',
  },
  trackInfoSection: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(217, 164, 65, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D9A441',
  },
  badgeSecondary: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeSecondaryText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A1A1AA',
  },
  trackTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FAFAFA',
    letterSpacing: -0.5,
  },
  artistName: {
    fontSize: 15,
    color: '#A1A1AA',
    marginTop: 4,
    fontWeight: '500',
  },
  progressSection: {
    width: '100%',
    marginVertical: 12,
  },
  timelineSlider: {
    width: '100%',
    height: 40,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  timeText: {
    fontSize: 11,
    color: '#71717A',
    fontVariant: ['tabular-nums'],
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginVertical: 18,
    paddingHorizontal: 8,
  },
  auxButton: {
    padding: 10,
  },
  skipButton: {
    padding: 12,
  },
  mainPlayButton: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#D9A441',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D9A441',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
    elevation: 8,
  },
  descriptionCard: {
    width: '100%',
    backgroundColor: '#141419',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(217, 164, 65, 0.18)',
    marginTop: 18,
  },
  descriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  descriptionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#D9A441',
    letterSpacing: 0.2,
  },
  descriptionText: {
    fontSize: 13,
    lineHeight: 20,
    color: '#D4D4D8',
  },
  lyricsCard: {
    width: '100%',
    backgroundColor: '#141419',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    marginTop: 16,
  },
  lyricsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  lyricsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lyricsTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  toggleLyricsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D9A441',
  },
  backstoryText: {
    fontSize: 12,
    lineHeight: 18,
    color: '#A1A1AA',
  },
  lyricsBody: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
  },
  lyricLine: {
    fontSize: 13,
    color: '#D4D4D8',
    lineHeight: 20,
  },
  chorusLine: {
    color: '#D9A441',
    fontWeight: '700',
  },
  creditsFooter: {
    marginTop: 24,
    alignItems: 'center',
    gap: 4,
  },
  creditsText: {
    fontSize: 10,
    color: '#52525B',
  },
});
