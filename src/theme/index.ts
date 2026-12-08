/**
 * Divine Melodies design tokens.
 * Dark, warm "studio gold" palette. Text colours meet WCAG AA (≥4.5:1) on `bg`.
 */
export const colors = {
  bg: '#0B0B0E',
  surface: '#121217',
  surfaceRaised: '#1A1A21',
  surfaceInput: '#16161C',
  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',

  text: '#FAFAFA',
  textSecondary: '#C4C4CC', // 11.6:1 on bg
  textMuted: '#9A9AA3',     // 6.9:1 on bg (was #71717A at 4.1:1)

  gold: '#D9A441',
  goldSoft: 'rgba(217,164,65,0.14)',
  goldBorder: 'rgba(217,164,65,0.32)',
  onGold: '#0B0B0E',

  success: '#4ADE80',
  successSoft: 'rgba(74,222,128,0.12)',
  danger: '#F87171',
  dangerSoft: 'rgba(248,113,113,0.12)',
} as const;

export const radius = { sm: 10, md: 14, lg: 18, xl: 24, pill: 999 } as const;
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 } as const;

export const type = {
  display: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5, color: colors.text },
  title: { fontSize: 20, fontWeight: '800' as const, letterSpacing: -0.3, color: colors.text },
  section: { fontSize: 16, fontWeight: '700' as const, letterSpacing: -0.2, color: colors.text },
  body: { fontSize: 14, lineHeight: 21, color: colors.textSecondary },
  caption: { fontSize: 12, color: colors.textMuted },
  overline: { fontSize: 10, fontWeight: '800' as const, letterSpacing: 1.1, color: colors.gold },
} as const;

/** Minimum touch target (Apple HIG 44pt / Material 48dp). */
export const HIT = 44;
