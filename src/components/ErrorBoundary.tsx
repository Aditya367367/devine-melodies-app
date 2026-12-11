import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { reloadAppAsync } from 'expo';
import { CircleAlert, RotateCw } from 'lucide-react-native';
import { colors, HIT, radius, space, type } from '../theme';

interface State {
  error: Error | null;
}

/**
 * Last line of defence: a render error anywhere below shows a recovery screen
 * instead of a blank white app.
 */
export class ErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Unhandled render error:', error, info.componentStack);
  }

  private restart = () => {
    reloadAppAsync('Restart after render error').catch(() => this.setState({ error: null }));
  };

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <View style={styles.container} accessibilityRole="alert">
        <CircleAlert size={40} color={colors.gold} />
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.body}>
          Divine Melodies hit an unexpected problem. Restarting the app usually fixes it.
        </Text>
        {__DEV__ && <Text style={styles.debug} numberOfLines={6}>{String(this.state.error)}</Text>}
        <Pressable
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
          onPress={this.restart}
          accessibilityRole="button"
        >
          <RotateCw size={17} color={colors.onGold} />
          <Text style={styles.buttonText}>Restart app</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: space.xxl, backgroundColor: colors.bg,
  },
  title: { ...type.title, marginTop: space.lg, textAlign: 'center' },
  body: { ...type.body, marginTop: space.sm, textAlign: 'center', maxWidth: 320 },
  debug: { ...type.caption, marginTop: space.lg, color: colors.danger, textAlign: 'center' },
  button: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xl,
    minHeight: HIT + 4, paddingHorizontal: space.xl, borderRadius: radius.lg, backgroundColor: colors.gold,
  },
  buttonText: { color: colors.onGold, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.75 },
});

export default ErrorBoundary;
