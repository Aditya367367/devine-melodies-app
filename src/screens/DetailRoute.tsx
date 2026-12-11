import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowLeft, SearchX } from 'lucide-react-native';
import { Album, Artist } from '../types/music';
import { useAlbumDetail } from '../hooks/useAlbumDetail';
import { useArtistDetail } from '../hooks/useArtistDetail';
import { DetailSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/EmptyState';
import { colors, HIT, radius, space } from '../theme';

/**
 * Resolves a detail route's slug to an entity. Uses the already-loaded list when it
 * contains the slug; otherwise fetches it by slug (e.g. an album opened from Now Playing
 * that is not on the first page). Never substitutes a different entity.
 */
interface DetailRouteProps<T> {
  slug?: string;
  items: T[];
  onBack: () => void;
  render: (item: T) => React.ReactElement;
}

const NotFound: React.FC<{ what: string; onBack: () => void }> = ({ what, onBack }) => (
  <View style={styles.container}>
    <Pressable
      onPress={onBack}
      style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={8}
    >
      <ArrowLeft size={20} color={colors.text} />
    </Pressable>
    <EmptyState
      icon={<SearchX size={36} color={colors.textMuted} />}
      title={`This ${what} isn't available`}
      body="It may have been removed, or the app couldn't reach the server. Go back and try again."
    />
  </View>
);

export const AlbumRoute: React.FC<DetailRouteProps<Album>> = ({ slug, items, onBack, render }) => {
  const listed = slug ? items.find((item) => item.slug === slug) : undefined;
  const { album, loading } = useAlbumDetail(listed ? undefined : slug);
  if (listed) return render(listed);
  if (loading) return <View style={styles.container}><DetailSkeleton /></View>;
  return album ? render(album) : <NotFound what="album" onBack={onBack} />;
};

export const ArtistRoute: React.FC<DetailRouteProps<Artist>> = ({ slug, items, onBack, render }) => {
  const listed = slug ? items.find((item) => item.slug === slug) : undefined;
  const { artist, loading } = useArtistDetail(listed ? undefined : slug);
  if (listed) return render(listed);
  if (loading) return <View style={styles.container}><DetailSkeleton /></View>;
  return artist ? render(artist) : <NotFound what="artist" onBack={onBack} />;
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  back: {
    width: HIT, height: HIT, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center',
    margin: space.lg, backgroundColor: colors.surface,
  },
  pressed: { opacity: 0.7 },
});
