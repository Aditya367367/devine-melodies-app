import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Disc, Headset, Home, Music2, Users } from 'lucide-react-native';
import { ScreenRoute } from '../types/music';
import { colors, HIT } from '../theme';

interface BottomNavBarProps {
  activeRoute: ScreenRoute;
  isPlaying?: boolean;
  onNavigate: (route: ScreenRoute) => void;
}

const TABS: { route: ScreenRoute; label: string; icon: typeof Home; matches: ScreenRoute[] }[] = [
  { route: 'home', label: 'Home', icon: Home, matches: ['home'] },
  { route: 'songs', label: 'Songs', icon: Music2, matches: ['songs'] },
  { route: 'albums', label: 'Albums', icon: Disc, matches: ['albums', 'album-detail'] },
  { route: 'artists', label: 'Artists', icon: Users, matches: ['artists', 'artist-detail'] },
  { route: 'support', label: 'Support', icon: Headset, matches: ['support', 'privacy-policy'] },
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeRoute, isPlaying, onNavigate }) => (
  <View style={styles.container}>
    <View style={styles.navBar} accessibilityRole="tablist">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        // Detail screens keep their parent tab highlighted.
        const isActive = tab.matches.includes(activeRoute);
        const showPlaying = tab.route === 'songs' && isPlaying;

        return (
          <Pressable
            key={tab.route}
            onPress={() => onNavigate(tab.route)}
            style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={showPlaying ? `${tab.label}, now playing` : tab.label}
          >
            <View style={[styles.iconPill, isActive && styles.iconPillActive]}>
              <Icon
                size={20}
                color={isActive ? colors.gold : colors.textMuted}
                strokeWidth={isActive ? 2.3 : 1.8}
              />
              {showPlaying && <View style={styles.playingDot} />}
            </View>
            <Text
              style={[styles.tabLabel, isActive ? styles.activeLabel : styles.inactiveLabel]}
              numberOfLines={1}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: 8,
    backgroundColor: 'transparent',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.surface,
    borderRadius: 24,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    minHeight: HIT + 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  iconPill: {
    width: 52,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: colors.goldSoft,
  },
  playingDot: {
    position: 'absolute',
    top: 3,
    right: 12,
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: colors.gold,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 3,
    letterSpacing: 0.1,
  },
  activeLabel: {
    color: colors.gold,
    fontWeight: '700',
  },
  inactiveLabel: {
    color: colors.textMuted,
    fontWeight: '500',
  },
});
