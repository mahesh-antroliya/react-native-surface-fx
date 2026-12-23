import type { ColorValue, ViewStyle } from 'react-native';
import { darken, fade, lighten, withAlpha } from './color';

/** One entry of the `boxShadow` style (React Native 0.76+, New Architecture). */
export type BoxShadow = Exclude<NonNullable<ViewStyle['boxShadow']>, string>[number];

const r1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Material-like elevation as two layered shadows (a soft key shadow plus a tight
 * ambient one). Looks the same on iOS and Android, unlike the legacy
 * `shadow*` props and Android's `elevation`.
 *
 * @param level 0 (flat) to 24
 */
export function elevation(level: number, color: ColorValue = '#000000'): BoxShadow[] {
  const e = clamp(level, 0, 24);
  if (e === 0) return [];
  return [
    {
      offsetX: 0,
      offsetY: r1(e * 0.5),
      blurRadius: r1(e * 1.1),
      spreadDistance: -r1(e * 0.12),
      color: withAlpha(color, r1((0.14 + e * 0.004) * 100) / 100),
    },
    {
      offsetX: 0,
      offsetY: r1(Math.max(1, e * 0.12)),
      blurRadius: r1(Math.max(2, e * 0.35)),
      color: withAlpha(color, 0.1),
    },
  ];
}

export type GlowOptions = {
  color: ColorValue;
  /** 0 to 2, default 1 */
  intensity?: number;
  /** Blur radius of the main layer, default 16 */
  radius?: number;
  /** Grow (positive) or shrink (negative) the glow, default 0 */
  spread?: number;
};

/** A colored glow: three stacked shadows, from a bright core to a wide halo. */
export function glow({ color, intensity = 1, radius = 16, spread = 0 }: GlowOptions): BoxShadow[] {
  const k = clamp(intensity, 0, 2);
  if (k === 0 || radius <= 0) return [];
  return [
    { offsetX: 0, offsetY: 0, blurRadius: r1(radius * 0.35), spreadDistance: spread, color: fade(color, Math.min(1, 0.9 * k)) },
    { offsetX: 0, offsetY: 0, blurRadius: r1(radius), spreadDistance: spread, color: fade(color, Math.min(1, 0.55 * k)) },
    { offsetX: 0, offsetY: 0, blurRadius: r1(radius * 2.2), spreadDistance: spread, color: fade(color, Math.min(1, 0.3 * k)) },
  ];
}

export type NeumorphicVariant = 'raised' | 'pressed' | 'flat';

export type NeumorphicOptions = {
  /** The surface color. Neumorphism needs it to match the parent's background. */
  background: ColorValue;
  variant?: NeumorphicVariant;
  /** Shadow offset, default 6 */
  distance?: number;
  /** Default distance * 2 */
  blur?: number;
  /** 0 to 1.5, default 1 */
  intensity?: number;
  /** Override the computed highlight color */
  lightColor?: ColorValue;
  /** Override the computed shade color */
  darkColor?: ColorValue;
};

/**
 * Soft-UI surface: a highlight from the top-left and a shade to the bottom-right,
 * both derived from the background. `pressed` uses inset shadows (Android 10+).
 */
export function neumorphic({
  background,
  variant = 'raised',
  distance = 6,
  blur,
  intensity = 1,
  lightColor,
  darkColor,
}: NeumorphicOptions): BoxShadow[] {
  if (variant === 'flat' || distance <= 0) return [];
  const k = clamp(intensity, 0, 1.5);
  // Unparseable backgrounds (e.g. PlatformColor) get neutral white/black shadows.
  const lit = lighten(background, 0.6);
  const shade = darken(background, 0.3);
  const light = lightColor ?? withAlpha(lit ?? '#ffffff', Math.min(1, (lit ? 0.85 : 0.6) * k));
  const dark = darkColor ?? withAlpha(shade ?? '#000000', Math.min(1, (shade ? 0.75 : 0.2) * k));
  const b = blur ?? distance * 2;
  const inset = variant === 'pressed';
  return [
    { offsetX: -distance, offsetY: -distance, blurRadius: b, color: light, inset },
    { offsetX: distance, offsetY: distance, blurRadius: b, color: dark, inset },
  ];
}

export type InnerShadowOptions = {
  color?: ColorValue;
  /** 0 to 1, default 0.25 */
  opacity?: number;
  /** Default 8 */
  blur?: number;
  offsetX?: number;
  /** Default 2: light from above */
  offsetY?: number;
  spread?: number;
};

/** A shadow inside the view's border box, like a pressed-in well or an input field (Android 10+). */
export function innerShadow({
  color = '#000000',
  opacity = 0.25,
  blur = 8,
  offsetX = 0,
  offsetY = 2,
  spread = 0,
}: InnerShadowOptions = {}): BoxShadow[] {
  return [{ offsetX, offsetY, blurRadius: blur, spreadDistance: spread, color: fade(color, opacity), inset: true }];
}
