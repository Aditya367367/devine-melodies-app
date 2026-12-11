import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock,
  CodeXml,
  ExternalLink,
  Headset,
  Mail,
  Send,
  ShieldCheck,
  UserRound,
} from 'lucide-react-native';
import { ScreenRoute } from '../types/music';
import {
  extractFieldErrors,
  submitSupportTicket,
  SupportCategory,
  SupportFieldErrors,
} from '../services/support.service';
import { useBranding } from '../hooks/useBranding';
import { colors, HIT, radius, space, type } from '../theme';

const CATEGORIES: { value: SupportCategory; label: string }[] = [
  { value: 'general', label: 'General' },
  { value: 'playback', label: 'Playback' },
  { value: 'account', label: 'Account & privacy' },
  { value: 'licensing', label: 'Licensing' },
  { value: 'studio', label: 'Studio booking' },
  { value: 'bug', label: 'Report a bug' },
];

const FAQS = [
  {
    q: 'Music stops when I lock my phone',
    a: 'Allow notifications for Divine Melodies in system settings. Android needs them to keep playback running in the background.',
  },
  {
    q: 'A song will not play',
    a: 'Check your connection and try again. If one specific track always fails, send us its name using the form below.',
  },
  {
    q: 'How do I book a studio session?',
    a: 'Choose "Studio booking", tell us your preferred dates and the type of project, and our team will reply by email.',
  },
];

const DEVELOPER = {
  name: 'Aditya Chauhan',
  role: 'Music Platform APIs & Cloud Architecture',
  links: [
    { key: 'email', label: 'Email', value: 'Suryachauhan367367@gmail.com', url: 'mailto:Suryachauhan367367@gmail.com', Icon: Mail },
    { key: 'github', label: 'GitHub', value: 'Aditya367367', url: 'https://github.com/Aditya367367', Icon: CodeXml },
    { key: 'linkedin', label: 'LinkedIn', value: 'Aditya Chauhan', url: 'https://www.linkedin.com/in/aditya-chauhan-1b1a95228/', Icon: UserRound },
  ],
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 5000;

interface SupportScreenProps {
  initialCategory?: string;
  onNavigate: (route: ScreenRoute, slug?: string) => void;
}

type Status = 'idle' | 'submitting' | 'success' | 'error';

export const SupportScreen: React.FC<SupportScreenProps> = ({ initialCategory, onNavigate }) => {
  const { branding } = useBranding();
  const startCategory = CATEGORIES.some((c) => c.value === initialCategory)
    ? (initialCategory as SupportCategory)
    : 'general';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<SupportCategory>(startCategory);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot, never shown
  const [errors, setErrors] = useState<SupportFieldErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const emailRef = useRef<InputHandle>(null);
  const subjectRef = useRef<InputHandle>(null);
  const messageRef = useRef<InputHandle>(null);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  const validate = (): SupportFieldErrors => {
    const next: SupportFieldErrors = {};
    if (name.trim().length < 2) next.name = 'Please enter your name.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Enter a valid email so we can reply.';
    if (subject.trim().length < 3) next.subject = 'Add a short subject.';
    if (message.trim().length < 10) next.message = 'Tell us a little more (at least 10 characters).';
    return next;
  };

  const canSubmit = useMemo(
    () => status !== 'submitting' && name && email && subject && message,
    [status, name, email, subject, message],
  );

  const handleSubmit = async () => {
    const found = validate();
    setErrors(found);
    setServerError(null);
    if (Object.keys(found).length) return;

    setStatus('submitting');
    try {
      const res = await submitSupportTicket({
        name: name.trim(),
        email: email.trim(),
        category,
        subject: subject.trim(),
        message: message.trim(),
        website,
      });
      setReference(res.reference);
      setStatus('success');
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    } catch (err: any) {
      const fieldErrors = extractFieldErrors(err);
      setErrors(fieldErrors);
      if (err?.statusCode === 429) {
        setServerError('Too many requests. Please wait a while before sending another message.');
      } else if (Object.keys(fieldErrors).length === 0) {
        setServerError(err?.isNetworkError
          ? 'Could not reach the server. Check your connection and try again.'
          : (err?.message || 'Something went wrong. Please try again.'));
      }
      setStatus('error');
    }
  };

  const resetForm = () => {
    setSubject('');
    setMessage('');
    setErrors({});
    setServerError(null);
    setStatus('idle');
  };

  const contactEmail = branding.contactEmail;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        ref={scrollRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerIcon}>
          <Headset size={24} color={colors.gold} />
        </View>
        <Text style={type.overline}>HELP CENTER</Text>
        <Text style={styles.title} accessibilityRole="header">How can we help?</Text>
        <Text style={styles.intro}>
          Send us a message and our team will reply to your email, usually within 1–2 business days.
        </Text>

        <View style={styles.metaRow}>
          <View style={styles.metaPill}>
            <Clock size={13} color={colors.textMuted} />
            <Text style={styles.metaText}>Replies in 1–2 days</Text>
          </View>
          {!!contactEmail && (
            <Pressable
              style={styles.metaPill}
              onPress={() => Linking.openURL(`mailto:${contactEmail}`).catch(() => undefined)}
              accessibilityRole="link"
              accessibilityLabel={`Email ${contactEmail}`}
            >
              <Mail size={13} color={colors.gold} />
              <Text style={[styles.metaText, { color: colors.gold }]} numberOfLines={1}>{contactEmail}</Text>
            </Pressable>
          )}
        </View>

        {status === 'success' ? (
          <View style={styles.successCard} accessibilityLiveRegion="polite">
            <CircleCheck size={36} color={colors.success} />
            <Text style={styles.successTitle}>Message sent</Text>
            <Text style={styles.successBody}>
              Thanks, {name.trim().split(' ')[0]}. We've received your request
              {reference ? ` (ref. ${reference})` : ''}. We'll reply to {email.trim()}.
            </Text>
            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={resetForm}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryBtnText}>Send another message</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Contact support</Text>

            {/* Category */}
            <Text style={styles.label}>Topic</Text>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {CATEGORIES.map((c) => {
                const active = c.value === category;
                return (
                  <Pressable
                    key={c.value}
                    onPress={() => setCategory(c.value)}
                    style={[styles.chip, active && styles.chipActive]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label="Your name"
              value={name}
              onChangeText={setName}
              error={errors.name}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
              maxLength={100}
            />
            <Field
              ref={emailRef}
              label="Email"
              value={email}
              onChangeText={setEmail}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => subjectRef.current?.focus()}
              maxLength={254}
            />
            <Field
              ref={subjectRef}
              label="Subject"
              value={subject}
              onChangeText={setSubject}
              error={errors.subject}
              returnKeyType="next"
              onSubmitEditing={() => messageRef.current?.focus()}
              maxLength={150}
            />
            <Field
              ref={messageRef}
              label="Message"
              value={message}
              onChangeText={setMessage}
              error={errors.message}
              multiline
              maxLength={MESSAGE_MAX}
              hint={`${message.length}/${MESSAGE_MAX}`}
              placeholder="Describe the issue. Include the song name or the steps that lead to it."
            />

            {/* Honeypot: off-screen and hidden from assistive tech */}
            <TextInput
              value={website}
              onChangeText={setWebsite}
              style={styles.honeypot}
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              autoComplete="off"
              tabIndex={-1}
            />

            {serverError && (
              <View style={styles.errorBanner} accessibilityLiveRegion="assertive">
                <CircleAlert size={16} color={colors.danger} />
                <Text style={styles.errorBannerText}>{serverError}</Text>
              </View>
            )}

            <Pressable
              onPress={handleSubmit}
              disabled={!canSubmit}
              style={({ pressed }) => [
                styles.primaryBtn,
                !canSubmit && styles.primaryBtnDisabled,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSubmit, busy: status === 'submitting' }}
              accessibilityLabel="Send message"
            >
              {status === 'submitting' ? (
                <ActivityIndicator color={colors.onGold} />
              ) : (
                <>
                  <Send size={17} color={colors.onGold} />
                  <Text style={styles.primaryBtnText}>Send message</Text>
                </>
              )}
            </Pressable>
          </View>
        )}

        {/* FAQ */}
        <Text style={[styles.sectionTitle]} accessibilityRole="header">Common questions</Text>
        <View style={styles.faqList}>
          {FAQS.map((item, i) => {
            const open = openFaq === i;
            return (
              <Pressable
                key={item.q}
                onPress={() => setOpenFaq(open ? null : i)}
                style={[styles.faqItem, i < FAQS.length - 1 && styles.faqDivider]}
                accessibilityRole="button"
                accessibilityState={{ expanded: open }}
              >
                <View style={styles.faqRow}>
                  <Text style={styles.faqQ}>{item.q}</Text>
                  <ChevronRight
                    size={18}
                    color={colors.textMuted}
                    style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }}
                  />
                </View>
                {open && <Text style={styles.faqA}>{item.a}</Text>}
              </Pressable>
            );
          })}
        </View>

        <Pressable
          style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}
          onPress={() => onNavigate('privacy-policy')}
          accessibilityRole="link"
        >
          <ShieldCheck size={18} color={colors.gold} />
          <Text style={styles.linkText}>Privacy Policy</Text>
          <ChevronRight size={18} color={colors.textMuted} />
        </Pressable>

        {/* Developer */}
        <Text style={styles.sectionTitle} accessibilityRole="header">Developer</Text>
        <View style={styles.devCard}>
          <View style={styles.devHeader}>
            <View style={styles.devAvatar}>
              <Text style={styles.devInitials}>AC</Text>
            </View>
            <View style={styles.flex}>
              <Text style={styles.devName}>{DEVELOPER.name}</Text>
              <Text style={styles.devRole}>{DEVELOPER.role}</Text>
            </View>
          </View>
          {DEVELOPER.links.map(({ key, label, value, url, Icon }) => (
            <Pressable
              key={key}
              style={({ pressed }) => [styles.devLink, pressed && styles.pressed]}
              onPress={() => Linking.openURL(url).catch(() => undefined)}
              accessibilityRole="link"
              accessibilityLabel={`${label}: ${value}`}
            >
              <Icon size={17} color={colors.gold} />
              <View style={styles.flex}>
                <Text style={styles.devLinkLabel}>{label}</Text>
                <Text style={styles.devLinkValue} numberOfLines={1}>{value}</Text>
              </View>
              <ExternalLink size={15} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
        <Text style={styles.copyright}>© 2026 Aditya Chauhan. All rights reserved.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

type InputHandle = React.ComponentRef<typeof TextInput>;

type FieldProps = Omit<React.ComponentProps<typeof TextInput>, 'ref'> & {
  ref?: React.Ref<InputHandle>;
  label: string;
  error?: string;
  hint?: string;
};

// React 19: `ref` is a regular prop for function components.
const Field = ({ ref, label, error, hint, multiline, style, ...rest }: FieldProps) => {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <TextInput
        ref={ref}
        {...rest}
        multiline={multiline}
        accessibilityLabel={label}
        accessibilityHint={error}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          focused && styles.inputFocused,
          !!error && styles.inputError,
          style,
        ]}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: space.xl, paddingTop: space.xl, paddingBottom: 140 },
  headerIcon: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.goldSoft, marginBottom: space.md,
  },
  title: { ...type.display, marginTop: space.xs },
  intro: { ...type.body, marginTop: space.sm },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.lg, marginBottom: space.xl },
  metaPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%',
    paddingHorizontal: 12, minHeight: 32, borderRadius: radius.pill,
    backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border,
  },
  metaText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600', flexShrink: 1 },

  card: {
    backgroundColor: colors.surface, borderRadius: radius.xl, padding: space.xl,
    borderWidth: 1, borderColor: colors.border,
  },
  cardTitle: { ...type.section, marginBottom: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginTop: space.sm, marginBottom: space.xl },
  chip: {
    minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, justifyContent: 'center',
    backgroundColor: colors.surfaceInput, borderWidth: 1, borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.goldSoft, borderColor: colors.goldBorder },
  chipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.gold },

  field: { marginBottom: space.lg },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  label: { fontSize: 13, fontWeight: '700', color: colors.text },
  hint: { fontSize: 11, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  input: {
    marginTop: space.sm, minHeight: 48, borderRadius: radius.md, paddingHorizontal: 14,
    backgroundColor: colors.surfaceInput, borderWidth: 1, borderColor: colors.border,
    color: colors.text, fontSize: 15,
  },
  inputMultiline: { minHeight: 140, paddingTop: 12, paddingBottom: 12 },
  inputFocused: { borderColor: colors.gold },
  inputError: { borderColor: colors.danger },
  errorText: { marginTop: 6, fontSize: 12, color: colors.danger },
  honeypot: { position: 'absolute', left: -10000, width: 1, height: 1, opacity: 0 },

  errorBanner: {
    flexDirection: 'row', gap: space.sm, alignItems: 'flex-start',
    padding: space.md, borderRadius: radius.md, backgroundColor: colors.dangerSoft, marginBottom: space.lg,
  },
  errorBannerText: { flex: 1, color: colors.danger, fontSize: 13, lineHeight: 19 },

  primaryBtn: {
    minHeight: 52, borderRadius: radius.lg, backgroundColor: colors.gold,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm,
  },
  primaryBtnDisabled: { opacity: 0.45 },
  primaryBtnText: { color: colors.onGold, fontSize: 15, fontWeight: '800' },
  pressed: { opacity: 0.75, transform: [{ scale: 0.98 }] },

  successCard: {
    alignItems: 'center', padding: space.xxl, borderRadius: radius.xl,
    backgroundColor: colors.successSoft, borderWidth: 1, borderColor: 'rgba(74,222,128,0.25)',
  },
  successTitle: { ...type.title, marginTop: space.md },
  successBody: { ...type.body, textAlign: 'center', marginTop: space.sm, marginBottom: space.xl },
  secondaryBtn: {
    minHeight: HIT, paddingHorizontal: space.xl, borderRadius: radius.lg, justifyContent: 'center',
    borderWidth: 1, borderColor: colors.borderStrong,
  },
  secondaryBtnText: { color: colors.text, fontWeight: '700', fontSize: 14 },

  sectionTitle: { ...type.section, marginTop: space.xxl, marginBottom: space.md },
  faqList: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border },
  faqItem: { paddingHorizontal: space.lg, paddingVertical: space.lg, minHeight: HIT },
  faqDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  faqRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  faqQ: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },
  faqA: { ...type.body, fontSize: 13, marginTop: space.sm },

  linkRow: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56, marginTop: space.lg,
    paddingHorizontal: space.lg, borderRadius: radius.xl, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border,
  },
  linkText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: '600' },

  devCard: {
    backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border,
    padding: space.lg,
  },
  devHeader: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.sm },
  devAvatar: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.goldBorder,
  },
  devInitials: { color: colors.gold, fontSize: 16, fontWeight: '800' },
  devName: { color: colors.text, fontSize: 16, fontWeight: '700' },
  devRole: { color: colors.textSecondary, fontSize: 12, marginTop: 2 },
  devLink: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: HIT,
    paddingVertical: space.sm, borderTopWidth: 1, borderTopColor: colors.border,
  },
  devLinkLabel: { color: colors.textMuted, fontSize: 11, fontWeight: '600' },
  devLinkValue: { color: colors.text, fontSize: 14, fontWeight: '600' },
  copyright: { color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: space.lg },
});

export default SupportScreen;
