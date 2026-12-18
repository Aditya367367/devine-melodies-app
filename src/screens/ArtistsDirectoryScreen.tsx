import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { EmptyState } from '../components/EmptyState';
import { colors } from '../theme';
import { Users, CheckCircle, ChevronRight, MicVocal } from 'lucide-react-native';
import { Artist, ScreenRoute } from '../types/music';
import { resolveImage } from '../utils/imageResolver';
import { ListRowSkeleton } from '../components/Skeleton';
import { joinMeta } from '../utils/format';

interface ArtistsDirectoryScreenProps {
  artists?: Artist[];
  loading?: boolean;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

export const ArtistsDirectoryScreen: React.FC<ArtistsDirectoryScreenProps> = ({
  artists: propArtists,
  loading = false,
  onNavigate,
}) => {
  const displayedArtists = propArtists || [];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Studio Artists</Text>
        <Text style={styles.headerSubtitle}>
          Verified composers, vocalists, and instrumentalists
        </Text>
      </View>

      {loading ? <View style={styles.skeletonList}>{[0, 1, 2, 3, 4].map((item) => <ListRowSkeleton key={item} />)}</View> : <FlatList
        data={displayedArtists}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={<MicVocal size={36} color={colors.textMuted} />}
            title="No artists yet"
            body="Studio artists will appear here."
          />
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.artistCard}
            activeOpacity={0.7}
            onPress={() => onNavigate('artist-detail', item.slug)}
          >
            <Image
              source={resolveImage(item.avatar)}
              style={styles.avatar}
            />

            <View style={styles.infoCol}>
              <View style={styles.nameRow}>
                <Text style={styles.artistName} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.verified && (
                  <CheckCircle size={14} color="#D9A441" style={{ marginLeft: 4 }} />
                )}
              </View>
              {!!item.role && <Text style={styles.roleText}>{item.role}</Text>}
              <Text style={styles.followersText}>
                {joinMeta(
                  item.followers && item.followers !== '0' && `${item.followers} followers`,
                  `${item.songCount} ${item.songCount === 1 ? 'release' : 'releases'}`,
                )}
              </Text>
            </View>

            <ChevronRight size={18} color="#52525B" />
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
  skeletonList: { paddingBottom: 110 },
  artistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#141419',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    marginBottom: 10,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#1E1E24',
    marginRight: 14,
  },
  infoCol: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  artistName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FAFAFA',
  },
  roleText: {
    fontSize: 12,
    color: '#D9A441',
    marginTop: 2,
    fontWeight: '500',
  },
  followersText: {
    fontSize: 11,
    color: '#71717A',
    marginTop: 4,
  },
});
