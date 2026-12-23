export {
  GlowView,
  ElevatedView,
  NeumorphicView,
  InnerShadowView,
  FilterView,
  PressableSurface,
  usePulse,
  useReducedMotion,
} from './components';
export type {
  GlowViewProps,
  ElevatedViewProps,
  NeumorphicViewProps,
  InnerShadowViewProps,
  FilterViewProps,
  PressableSurfaceProps,
  PulseConfig,
} from './components';

export { elevation, glow, neumorphic, innerShadow } from './shadows';
export type { BoxShadow, GlowOptions, NeumorphicOptions, NeumorphicVariant, InnerShadowOptions } from './shadows';

export { presets, resolveFilter, isFilterSupported, filterName } from './filters';
export type { Filter, FilterName, FilterSpec, FilterPreset, PlatformInfo } from './filters';

export { parseColor, toRgbaString, fade, withAlpha, mix, lighten, darken } from './color';
export type { RGBA } from './color';

export { splitStyle } from './style';
