import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

interface SkeletonBlockProps {
  style?: StyleProp<ViewStyle>;
}

export const SkeletonBlock: React.FC<SkeletonBlockProps> = ({ style }) => (
  <View style={[styles.block, style]} />
);

export const HorizontalCardSkeleton: React.FC<{ kind?: 'square' | 'artist' }> = ({
  kind = 'square',
}) => (
  <View style={styles.horizontalCard}>
    <SkeletonBlock style={kind === 'artist' ? styles.avatar : styles.squareArtwork} />
    <SkeletonBlock style={styles.title} />
    <SkeletonBlock style={styles.subtitle} />
  </View>
);

export const ListRowSkeleton: React.FC = () => (
  <View style={styles.listRow}>
    <SkeletonBlock style={styles.rowArtwork} />
    <View style={styles.rowText}>
      <SkeletonBlock style={styles.rowTitle} />
      <SkeletonBlock style={styles.rowSubtitle} />
    </View>
  </View>
);

export const DetailSkeleton: React.FC = () => (
  <View style={styles.detailContent}>
    <SkeletonBlock style={styles.detailNav} />
    <SkeletonBlock style={styles.detailArtwork} />
    <SkeletonBlock style={styles.detailTitle} />
    <SkeletonBlock style={styles.detailSubtitle} />
    {[0, 1, 2, 3].map((item) => <ListRowSkeleton key={item} />)}
  </View>
);

const styles = StyleSheet.create({
  block: {
    backgroundColor: '#202026',
    overflow: 'hidden',
  },
  horizontalCard: {
    width: 130,
    marginRight: 12,
  },
  squareArtwork: {
    width: 130,
    height: 130,
    borderRadius: 16,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
  },
  title: {
    width: '88%',
    height: 12,
    borderRadius: 6,
    marginTop: 9,
  },
  subtitle: {
    width: '58%',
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
