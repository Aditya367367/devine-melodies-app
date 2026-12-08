import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useResponsiveLayout } from '../utils/responsive';

interface SkeletonBlockProps {
  style?: StyleProp<ViewStyle>;
}

const SHIMMER_DURATION_MS = 1300;

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({ style }) => {
  const [containerWidth, setContainerWidth] = useState(220);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    progress.setValue(0);
    const loop = Animated.loop(
      Animated.timing(progress, {
        toValue: 1,
        duration: SHIMMER_DURATION_MS,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [progress]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0 && Math.abs(nextWidth - containerWidth) > 2) {
      setContainerWidth(nextWidth);
    }
  };

  const waveWidth = Math.max(containerWidth * 0.75, 110);
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-waveWidth, containerWidth],
  });

  return (
    <View style={[styles.block, style]} onLayout={handleLayout}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.waveContainer,
          {
            width: waveWidth,
            transform: [{ translateX }],
          },
        ]}
      >
        <LinearGradient
          colors={[
            'rgba(255, 255, 255, 0)',
            'rgba(255, 255, 255, 0.05)',
            'rgba(255, 255, 255, 0.14)',
            'rgba(255, 255, 255, 0.05)',
            'rgba(255, 255, 255, 0)',
          ]}
          start={{ x: 0, y: 0.35 }}
          end={{ x: 1, y: 0.65 }}
          style={styles.waveGradient}
        />
      </Animated.View>
    </View>
  );
};

export const HorizontalCardSkeleton: React.FC<{
  kind?: 'square' | 'artist' | 'album';
  width?: number;
}> = ({ kind = 'square', width }) => {
  if (kind === 'album') {
    const cardWidth = width ?? 216;
    return (
      <View style={[styles.horizontalCard, { width: cardWidth }]}>
        <SkeletonBlock style={[styles.albumArtwork, { width: cardWidth }]} />
        <SkeletonBlock style={styles.title} />
        <SkeletonBlock style={styles.subtitle} />
      </View>
    );
  }

  const cardWidth = kind === 'artist' ? 90 : (width ?? 132);
  return (
    <View style={[styles.horizontalCard, { width: cardWidth }]}>
      <SkeletonBlock
        style={
          kind === 'artist'
            ? styles.avatar
            : [styles.squareArtwork, { width: cardWidth, height: cardWidth }]
        }
      />
      <SkeletonBlock style={styles.title} />
      <SkeletonBlock style={styles.subtitle} />
    </View>
  );
};

export const ListRowSkeleton: React.FC = () => (
  <View style={styles.listRow}>
    <SkeletonBlock style={styles.rowArtwork} />
    <View style={styles.rowText}>
      <SkeletonBlock style={styles.rowTitle} />
      <SkeletonBlock style={styles.rowSubtitle} />
    </View>
  </View>
);

export const DetailSkeleton: React.FC = () => {
  const { contentWidth } = useResponsiveLayout();
  const artworkSize = Math.min(Math.max(contentWidth * 0.5, 168), 220);

  return (
    <View style={styles.detailContent}>
      <SkeletonBlock style={styles.detailNav} />
      <SkeletonBlock
        style={[
          styles.detailArtwork,
          { width: artworkSize, height: artworkSize },
        ]}
      />
      <SkeletonBlock style={styles.detailTitle} />
      <SkeletonBlock style={styles.detailSubtitle} />
      {[0, 1, 2, 3].map((item) => (
        <ListRowSkeleton key={item} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#1B1B22',
    overflow: 'hidden',
    position: 'relative',
  },
  waveContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
  waveGradient: {
    flex: 1,
  },
  horizontalCard: {
    width: 132,
    marginRight: 12,
  },
  squareArtwork: {
    width: 132,
    height: 132,
    borderRadius: 16,
  },
  albumArtwork: {
    width: 216,
    height: 104,
    borderRadius: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignSelf: 'center',
  },
  title: {
    width: '84%',
    height: 12,
    borderRadius: 6,
    marginTop: 9,
  },
  subtitle: {
    width: '56%',
    height: 10,
    borderRadius: 5,
    marginTop: 6,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 68,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  rowArtwork: {
    width: 44,
    height: 44,
    borderRadius: 10,
  },
  rowText: {
    flex: 1,
    marginLeft: 12,
  },
  rowTitle: {
    width: '62%',
    height: 13,
    borderRadius: 6,
  },
  rowSubtitle: {
    width: '42%',
    height: 10,
    borderRadius: 5,
    marginTop: 7,
  },
  detailContent: {
    flex: 1,
    paddingBottom: 110,
  },
  detailNav: {
    width: 140,
    height: 18,
    borderRadius: 8,
    marginLeft: 20,
    marginTop: 20,
  },
  detailArtwork: {
    width: 200,
    height: 200,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 28,
  },
  detailTitle: {
    width: '52%',
    height: 22,
    borderRadius: 9,
    alignSelf: 'center',
    marginTop: 20,
  },
  detailSubtitle: {
    width: '34%',
    height: 13,
    borderRadius: 6,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 24,
  },
});
