import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Home, Music2, Disc, Users, ShieldCheck } from 'lucide-react-native';
import { ScreenRoute } from '../types/music';

interface BottomNavBarProps {
  activeRoute: ScreenRoute;
  isPlaying?: boolean;
  onNavigate: (route: ScreenRoute) => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  activeRoute,
  isPlaying,
  onNavigate,
}) => {
  const tabs: { route: ScreenRoute; label: string; icon: any }[] = [
    { route: 'home', label: 'Home', icon: Home },
    { route: 'songs', label: 'Songs', icon: Music2 },
    { route: 'albums', label: 'Albums', icon: Disc },
    { route: 'artists', label: 'Artists', icon: Users },
    { route: 'privacy-policy', label: 'Privacy', icon: ShieldCheck },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRoute === tab.route;
          const isSongsTab = tab.route === 'songs';

          return (
            <TouchableOpacity
              key={tab.route}
              onPress={() => onNavigate(tab.route)}
              style={styles.tabItem}
              activeOpacity={0.7}
            >
              <View style={styles.iconWrapper}>
                <Icon
                  size={20}
                  color={isActive ? '#D9A441' : '#71717A'}
                  strokeWidth={isActive ? 2.2 : 1.8}
                />
                {isSongsTab && isPlaying && (
                  <View style={styles.playingPulseDot} />
                )}
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  isActive ? styles.activeLabel : styles.inactiveLabel,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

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
    backgroundColor: '#121217',
    borderRadius: 22,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 10,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playingPulseDot: {
    position: 'absolute',
    top: -2,
    right: -5,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D9A441',
  },
  tabLabel: {
    fontSize: 10,
    marginTop: 4,
    fontWeight: '500',
  },
  activeLabel: {
    color: '#D9A441',
    fontWeight: '700',
  },
  inactiveLabel: {
    color: '#71717A',
  },
});
