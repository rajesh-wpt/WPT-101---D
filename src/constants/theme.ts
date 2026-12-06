/**
 * WPT 101 - D Design System
 * Based on Design File v1.0 — single light theme (no dark mode)
 * All colours, spacing, radii, and typography tokens
 * 
 * Also maintains backward compatibility with existing template code
 */

import { Platform } from 'react-native';

// ============================================================================
// BACKWARD COMPATIBILITY — Original template theme (light/dark)
// ============================================================================

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

// ============================================================================
// DESIGN SYSTEM COLOURS — Design File §1.1 (single light theme)
// ============================================================================

export const colors = {
  // Primary brand
  primary: '#2457D6',
  primaryPressed: '#1C45AD',
  primarySoft: '#E8EEFC',
  primaryDisabled: '#B8C6EE',

  // Text
  text: '#1F1F1F',      // All main text (readable on all note colours)
  text2: '#5F6368',     // Second-level text, placeholders, "added by", ticked items

  // Borders & surfaces
  border: '#DADCE0',    // Input and card borders, dividers
  bg: '#F6F7F9',        // Screen background
  surface: '#FFFFFF',   // Top bars, inputs, dialogs, editor

  // Status colours
  danger: '#C5221F',       // Delete, error text, error border
  dangerSoft: '#FDECEA',   // Error banner background
  dangerText: '#8C1D18',   // Error banner text
  success: '#188038',      // "Saved" status text
  warnBg: '#FEF7E0',       // Offline banner background
  warnText: '#7A4F01',     // Offline banner text
  infoText: '#1A73E8',     // Info banner text

  // Brand
  brandNavy: '#0B1F44',    // Footer logo area only

  // Overlay
  overlay: 'rgba(0,0,0,0.32)',
  toast: '#202124',
} as const;

// ============================================================================
// NOTE COLOURS — Design File §1.2
// ============================================================================

export const NOTE_COLOURS = [
  { key: 'white' as const, label: 'White', hex: '#FFFFFF' },
  { key: 'yellow' as const, label: 'Yellow', hex: '#FFF4B8' },
  { key: 'green' as const, label: 'Green', hex: '#D9F5D0' },
  { key: 'blue' as const, label: 'Blue', hex: '#D6E9FF' },
  { key: 'pink' as const, label: 'Pink', hex: '#FFD9E6' },
  { key: 'purple' as const, label: 'Purple', hex: '#E8DEFF' },
] as const;

export type NoteColour = typeof NOTE_COLOURS[number]['key'];

export function noteColourHex(colour: NoteColour): string {
  const found = NOTE_COLOURS.find((c) => c.key === colour);
  return found?.hex ?? colors.surface;
}

// ============================================================================
// SPACING — Design File §1.4 (only these steps allowed)
// ============================================================================

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
} as const;

// ============================================================================
// RADIUS — Design File §1.4
// ============================================================================

export const radius = {
  input: 10,      // Inputs & buttons
  card: 12,       // Cards
  dialog: 16,     // Dialogs
  sheet: 18,      // Bottom sheet top corners
  search: 22,     // Search bar
  fab: 28,        // "+ New" FAB
} as const;

// ============================================================================
// LIMITS — PRD
// ============================================================================

export const LIMITS = {
  title: 100,
  body: 10000,
  item: 100,
  itemText: 100,
  listItems: 100,
  maxItems: 100,
  guestItems: 10,
  guestMaxItems: 10,
  guestName: 30,
  name: 30,
  shareCodeLength: 8,
} as const;

// ============================================================================
// BREAKPOINTS
// ============================================================================

export const WIDE_BREAKPOINT = 900; // px — split view activates here

// ============================================================================
// BACKWARD COMPATIBILITY — Template constants
// ============================================================================

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;

// ============================================================================
// FONTS — Design File §1.3 (system font, no custom font)
// ============================================================================

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'system-ui',
    serif: 'Georgia',
    rounded: 'system-ui',
    mono: 'monospace',
  },
});

// ============================================================================
// TYPOGRAPHY — Design File §1.3
// ============================================================================

export const Typography = {
  // Phone / Projector
  screenTitle: { phone: 24, projector: 24, weight: '700' as const },
  noteTitle: { phone: 22, projector: 30, weight: '700' as const },
  body: { phone: 16, projector: 20, weight: '400' as const },
  cardTitle: { phone: 16, projector: 16, weight: '600' as const },
  cardLine: { phone: 14, projector: 14, weight: '400' as const },
  small: { phone: 13, projector: 14, weight: '400' as const },
  button: { phone: 16, projector: 16, weight: '600' as const },
  shareCode: { phone: 20, projector: 36, weight: '700' as const, letterSpacing: 3 },
} as const;

// ============================================================================
// WEB OUTLINE RESET — Design File: never use default web outline
// ============================================================================

export const noWebOutline = {
  outlineWidth: 0,
} as const;

// ============================================================================
// SHADOWS / ELEVATION
// ============================================================================

export const shadows = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  fab: {
    shadowColor: colors.primary,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  menu: {
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
} as const;