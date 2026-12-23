import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ColorValue,
  type GestureResponderEvent,
  type NativeSyntheticEvent,
  type PressableProps,
  type StyleProp,
  type TargetedEvent,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { elevation, glow, innerShadow, neumorphic, type BoxShadow, type InnerShadowOptions, type NeumorphicVariant } from './shadows';
import { presets, resolveFilter, type Filter, type FilterPreset, type FilterSpec } from './filters';
import { pickRadius, splitStyle } from './style';

const platform = { OS: Platform.OS, Version: Platform.Version };
const fill = { flexGrow: 1 } as const;

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/** True when the user asked the OS to reduce motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => alive && setReduced(r))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      alive = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

export type PulseConfig = { duration?: number; minOpacity?: number };

/** An Animated value looping 1 → minOpacity → 1 on the native driver; holds at 1 when off or with reduced motion. */
export function usePulse(enabled: boolean, { duration = 1800, minOpacity = 0.35 }: PulseConfig = {}): Animated.Value {
  const value = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!enabled || reduced) {
      value.setValue(1);
      return;
    }
    const half = Math.max(1, duration / 2);
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: minOpacity, duration: half, easing: ease, useNativeDriver: true }),
        Animated.timing(value, { toValue: 1, duration: half, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [enabled, reduced, duration, minOpacity, value]);
  return value;
}

// ---------------------------------------------------------------------------
// GlowView
// ---------------------------------------------------------------------------

export type GlowViewProps = ViewProps & {
  /** Glow color, default '#7c5cff' */
  color?: ColorValue;
  /** 0 to 2, default 1 */
  intensity?: number;
  /** Blur radius, default 16 */
  radius?: number;
  /** Grow or shrink the glow, default 0 */
  spread?: number;
  /** Breathe the glow in and out. Uses the native driver; respects reduce motion. */
  pulse?: boolean | PulseConfig;
};

/**
 * A view with a colored glow around it.
 *
 *   <GlowView color="#00e0ff" pulse style={{ borderRadius: 16, padding: 16, backgroundColor: '#111' }}>
 */
export function GlowView({ color = '#7c5cff', intensity = 1, radius = 16, spread = 0, pulse = false, style, children, ...rest }: GlowViewProps) {
  const shadows = glow({ color, intensity, radius, spread });
  const pulseOn = Boolean(pulse);
  const opacity = usePulse(pulseOn, typeof pulse === 'object' ? pulse : undefined);

  if (!pulseOn) {
    return (
      <View {...rest} style={[style, { boxShadow: shadows }]}>
        {children}
      </View>
    );
  }
  // Pulsing: boxShadow cannot be animated on the native driver, so the glow lives on
  // its own transparent layer whose opacity is animated. Outset shadows render on
  // transparent views and are never drawn under the box itself.
  const { outer, inner } = splitStyle(StyleSheet.flatten(style));
  return (
    <View style={outer}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, pickRadius(outer), { boxShadow: shadows, opacity }]} />
      <View {...rest} style={[inner, pickRadius(outer), fill]}>
        {children}
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// ElevatedView
// ---------------------------------------------------------------------------

export type ElevatedViewProps = ViewProps & {
  /** 0 to 24, default 4 */
  level?: number;
  /** Default black */
  shadowColor?: ColorValue;
};

/** Consistent, Material-like elevation on both platforms. */
export function ElevatedView({ level = 4, shadowColor = '#000000', style, ...rest }: ElevatedViewProps) {
  return <View {...rest} style={[style, { boxShadow: elevation(level, shadowColor) }]} />;
}

// ---------------------------------------------------------------------------
// NeumorphicView
// ---------------------------------------------------------------------------

export type NeumorphicViewProps = ViewProps & {
  variant?: NeumorphicVariant;
  /** Surface color; must match the parent's background. Default: style.backgroundColor or '#e0e5ec'. */
  background?: ColorValue;
  /** Default 6 */
  distance?: number;
  blur?: number;
  /** 0 to 1.5, default 1 */
  intensity?: number;
  lightColor?: ColorValue;
  darkColor?: ColorValue;
};

/** Soft-UI surface that looks raised from, or pressed into, its background. */
export function NeumorphicView({
  variant = 'raised',
  background,
  distance,
  blur,
  intensity,
  lightColor,
  darkColor,
  style,
  ...rest
}: NeumorphicViewProps) {
  const bg = background ?? StyleSheet.flatten(style)?.backgroundColor ?? '#e0e5ec';
  const shadows = neumorphic({ background: bg, variant, distance, blur, intensity, lightColor, darkColor });
  return <View {...rest} style={[{ backgroundColor: bg }, style, { boxShadow: shadows }]} />;
}

// ---------------------------------------------------------------------------
// InnerShadowView
// ---------------------------------------------------------------------------

export type InnerShadowViewProps = ViewProps & InnerShadowOptions;

/** A shadow inside the view, e.g. a pressed-in well or a text field. Android 10+ for inset shadows. */
export function InnerShadowView({ color, opacity, blur, offsetX, offsetY, spread, style, ...rest }: InnerShadowViewProps) {
  return <View {...rest} style={[style, { boxShadow: innerShadow({ color, opacity, blur, offsetX, offsetY, spread }) }]} />;
}

// ---------------------------------------------------------------------------
// FilterView
// ---------------------------------------------------------------------------

export type FilterViewProps = ViewProps & {
  /** A preset name, a filter list, or { filter, fallback }. */
  filter?: FilterPreset | Filter[] | FilterSpec | null;
  /** Used when `filter` is a list and part of it is unsupported here (e.g. grayscale on iOS). */
  fallback?: Filter[];
};

/**
 * Apply a CSS-like filter to a view and its children, with a fallback where the
 * platform can't render it (iOS supports only brightness and opacity).
 * Note: a filter clips children to the view's bounds.
 */
export function FilterView({ filter, fallback, style, ...rest }: FilterViewProps) {
  const spec = toSpec(filter, fallback);
  const resolved = resolveFilter(spec, platform);
  return <View {...rest} style={[style, resolved.length ? { filter: resolved } : null]} />;
}

function toSpec(filter: FilterViewProps['filter'], fallback?: Filter[]): FilterSpec | null {
  if (!filter) return null;
  if (typeof filter === 'string') return presets[filter];
  if (Array.isArray(filter)) return { filter, fallback };
  return filter;
}

// ---------------------------------------------------------------------------
// PressableSurface
// ---------------------------------------------------------------------------

export type PressableSurfaceProps = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode | ((state: { pressed: boolean; focused: boolean }) => React.ReactNode);
  /** Resting elevation 0–24, default 4 */
  elevation?: number;
  /** Elevation while pressed, default 1 */
  pressedElevation?: number;
  shadowColor?: ColorValue;
  /** Add a colored glow… */
  glowColor?: ColorValue;
  /** …only while pressed or focused (default true), or always (false). */
  glowOnInteraction?: boolean;
  /** Brightness while pressed; below 1 darkens, above 1 lightens. Default 0.92. Works on iOS and Android. */
  highlight?: number;
  /** Scale while pressed (native driver), default 0.98. 1 turns it off. */
  pressScale?: number;
  /** Look when disabled: a filter preset/spec, or null for none. Default 'disabled'. */
  disabledFilter?: FilterPreset | FilterSpec | null;
};

/**
 * A button-like surface: the shadow sinks, the surface darkens and shrinks a little
 * when pressed, and it greys out when disabled. Shadow and filter live on separate
 * layers because a filter clips its view (and so would clip the shadow).
 */
export function PressableSurface({
  style,
  children,
  elevation: level = 4,
  pressedElevation = 1,
  shadowColor = '#000000',
  glowColor,
  glowOnInteraction = true,
  highlight = 0.92,
  pressScale = 0.98,
  disabledFilter = 'disabled',
  disabled,
  onPressIn,
  onPressOut,
  onFocus,
  onBlur,
  accessibilityRole = 'button',
  ...rest
}: PressableSurfaceProps) {
  const [pressed, setPressed] = useState(false);
  const [focused, setFocused] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;
  const reduced = useReducedMotion();

  const animateTo = (toValue: number) => {
    if (pressScale === 1 || reduced) return;
    Animated.spring(scale, { toValue, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  };

  const { outer, inner } = splitStyle(StyleSheet.flatten(style));
  const active = !disabled && (pressed || focused);
  const shadows: BoxShadow[] = [
    ...elevation(disabled ? 0 : pressed ? pressedElevation : level, shadowColor),
    ...(glowColor && !disabled && (active || !glowOnInteraction) ? glow({ color: glowColor, intensity: pressed ? 1 : 0.7 }) : []),
  ];
  const filter = disabled
    ? resolveFilter(typeof disabledFilter === 'string' ? presets[disabledFilter] : disabledFilter, platform)
    : pressed && highlight !== 1
      ? resolveFilter([{ brightness: highlight }], platform)
      : [];

  const userTransform = Array.isArray(outer.transform) ? outer.transform : [];
  return (
    <Animated.View style={[outer, { boxShadow: shadows, transform: [...userTransform, { scale }] }]}>
      <Pressable
        {...rest}
        accessibilityRole={accessibilityRole}
        disabled={disabled}
        onPressIn={(e: GestureResponderEvent) => {
          setPressed(true);
          animateTo(pressScale);
          onPressIn?.(e);
        }}
        onPressOut={(e: GestureResponderEvent) => {
          setPressed(false);
          animateTo(1);
          onPressOut?.(e);
        }}
        onFocus={(e: NativeSyntheticEvent<TargetedEvent>) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e: NativeSyntheticEvent<TargetedEvent>) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[inner, pickRadius(outer), fill, filter.length ? { filter } : null]}
      >
        {typeof children === 'function' ? children({ pressed, focused }) : children}
      </Pressable>
    </Animated.View>
  );
}
