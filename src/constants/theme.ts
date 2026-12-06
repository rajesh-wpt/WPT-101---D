import { Platform, type TextStyle } from 'react-native';

// WPT 101 - D · shared design values (Design File v1.0, section 1)

export const colors = {
  primary: '#2457D6',
  primaryPressed: '#1C45AD',
  primarySoft: '#E8EEFC',
  primaryDisabled: '#B8C6EE',
  text: '#1F1F1F',
  text2: '#5F6368',
  border: '#DADCE0',
  bg: '#F6F7F9',
  surface: '#FFFFFF',
  danger: '#C5221F',
  dangerSoft: '#FDECEA',
  dangerText: '#8C1D18',
  success: '#188038',
  warnBg: '#FEF7E0',
  warnText: '#7A4F01',
  infoText: '#173A8F',
  brandNavy: '#0B1F44',
  overlay: 'rgba(0,0,0,0.45)',
  toast: '#202124',
};

export const NOTE_COLOURS = [
  { key: 'white', label: 'White', hex: '#FFFFFF' },
  { key: 'yellow', label: 'Yellow', hex: '#FFF4B8' },
  { key: 'green', label: 'Green', hex: '#D9F5D0' },
  { key: 'blue', label: 'Blue', hex: '#D6E9FF' },
  { key: 'pink', label: 'Pink', hex: '#FFD9E6' },
  { key: 'purple', label: 'Purple', hex: '#E8DEFF' },
] as const;

export type NoteColour = (typeof NOTE_COLOURS)[number]['key'];

export function noteColourHex(key: string): string {
  const found = NOTE_COLOURS.find((c) => c.key === key);
  return found ? found.hex : '#FFFFFF';
}

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };
export const radius = { input: 10, card: 12, dialog: 16, sheet: 18 };

// 900 px or wider = split view (laptop / projector)
export const WIDE_BREAKPOINT = 900;

// Same limits as the database (001_init.sql)
export const LIMITS = {
  title: 100,
  body: 10000,
  item: 100,
  name: 30,
  guestItems: 10,
  listItems: 100,
};

// Typing fields: hide the browser's own black focus box on the web
// (the app draws its own blue focus border instead)
export const noWebOutline: TextStyle =
  Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : {};

// ---------------------------------------------------------------------------
// Compatibility exports for the Expo starter template components.
// The main app uses the design tokens above; these keep template screens typed.
// ---------------------------------------------------------------------------

export const Colors = {
  light: {
    text: colors.text,
    textSecondary: colors.text2,
    background: colors.bg,
    backgroundElement: colors.surface,
    backgroundSelected: colors.primarySoft,
    tint: colors.primary,
    icon: colors.text2,
    tabIconDefault: colors.text2,
    tabIconSelected: colors.primary,
  },
  dark: {
    text: '#ECEDEE',
    textSecondary: '#9BA1A6',
    background: '#151718',
    backgroundElement: '#1F2324',
    backgroundSelected: '#24304A',
    tint: '#6EA8FF',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#6EA8FF',
  },
} as const;

export type ThemeName = keyof typeof Colors;
export type ThemeColor = keyof (typeof Colors)['light'];

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
} as const;

export const MaxContentWidth = 800;
export const BottomTabInset = 0;

export const Fonts = {
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    web: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
    default: 'monospace',
  }),
};
