import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ShieldCheck } from 'lucide-react-native';

const POLICY_SECTIONS = [
  {
    title: 'Information we process',
    body: 'We process the information needed to provide the app, such as playback activity, device and app diagnostics, and details you provide when you contact us. We do not sell personal information.',
  },
  {
    title: 'How we use information',
    body: 'Information is used to stream music, maintain and improve the service, protect the app from misuse, respond to support requests, and meet legal obligations.',
  },
  {
    title: 'Sharing and storage',
    body: 'We share information only with service providers that help operate Divine Melodies, when required by law, or when necessary to protect our users and service. We keep information only for as long as it is needed for these purposes.',
  },
  {
    title: 'Your choices',
    body: 'You can control device permissions in your system settings. Depending on where you live, you may have rights to access, correct, delete, or restrict the use of your personal information.',
  },
  {
    title: 'Contact and updates',
    body: 'For privacy questions or requests, contact Divine Melodies through the support channel provided by your studio or account administrator. We may update this policy and will post the revised version here.',
  },
];

export const PrivacyPolicyScreen: React.FC = () => (
  <ScrollView
    style={styles.container}
    contentContainerStyle={styles.content}
    showsVerticalScrollIndicator={false}
  >
    <View style={styles.heroIcon}>
      <ShieldCheck size={24} color="#D9A441" />
    </View>
    <Text style={styles.title}>Privacy Policy</Text>
    <Text style={styles.updated}>Last updated: December 1, 2026</Text>
    <Text style={styles.intro}>
      Divine Melodies respects your privacy. This policy explains how we handle
      information when you use our music and studio services.
    </Text>

    {POLICY_SECTIONS.map((section) => (
      <View key={section.title} style={styles.section}>
        <Text style={styles.sectionTitle}>{section.title}</Text>
        <Text style={styles.sectionBody}>{section.body}</Text>
      </View>
    ))}
  </ScrollView>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0B0E',
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 116,
  },
  heroIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 24,
    backgroundColor: 'rgba(217, 164, 65, 0.14)',
    marginBottom: 14,
  },
  title: {
    color: '#FAFAFA',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  updated: {
    color: '#71717A',
    fontSize: 12,
    marginTop: 5,
  },
  intro: {
    color: '#D4D4D8',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 20,
    marginBottom: 10,
  },
  section: {
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  sectionTitle: {
    color: '#FAFAFA',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 7,
  },
  sectionBody: {
    color: '#A1A1AA',
    fontSize: 13,
    lineHeight: 20,
  },
});
