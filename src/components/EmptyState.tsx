import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, space, type } from '../theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  body?: string;
}

/** Placeholder for a list with nothing to show (no data yet, or the API is unreachable). */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, body }) => (
  <View style={styles.container}>
    {icon}
    <Text style={styles.title}>{title}</Text>
    {body ? <Text style={styles.body}>{body}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingVertical: space.xxl * 2, paddingHorizontal: space.xl, gap: space.sm },
  title: { ...type.section, color: colors.text, textAlign: 'center', marginTop: space.sm },
  body: { ...type.body, textAlign: 'center', maxWidth: 300 },
});

export default EmptyState;
