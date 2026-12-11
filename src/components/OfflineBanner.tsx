import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { reloadAppAsync } from 'expo';
import { WifiOff } from 'lucide-react-native';
import { useApiReachable } from '../services/connectivity';
import { colors, HIT, radius, space } from '../theme';

/** Shown while the API is unreachable. Retry reloads the app so every screen refetches. */
export const OfflineBanner: React.FC = () => {
  const reachable = useApiReachable();
  const [retrying, setRetrying] = useState(false);

  if (reachable) return null;

  const retry = () => {
    setRetrying(true);
    reloadAppAsync('Retry after network error').catch(() => setRetrying(false));
  };

  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <WifiOff size={16} color={colors.danger} />
      <Text style={styles.text}>Can't reach Divine Melodies. Check your connection.</Text>
      <Pressable
        onPress={retry}
        disabled={retrying}
        hitSlop={8}
        style={({ pressed }) => [styles.retry, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Retry"
      >
        {retrying ? <ActivityIndicator size="small" color={colors.text} /> : <Text style={styles.retryText}>Retry</Text>}
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm,
    marginHorizontal: space.md, marginTop: space.sm, paddingLeft: space.md, paddingRight: space.xs,
    minHeight: HIT, borderRadius: radius.md,
    backgroundColor: colors.dangerSoft, borderWidth: 1, borderColor: 'rgba(248,113,113,0.3)',
  },
  text: { flex: 1, color: colors.text, fontSize: 13, fontWeight: '600' },
  retry: { minHeight: 36, minWidth: 64, paddingHorizontal: space.md, justifyContent: 'center', alignItems: 'center', borderRadius: radius.sm },
  retryText: { color: colors.text, fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.7 },
});

export default OfflineBanner;
