import type { ViewStyle } from 'react-native';

/**
 * Keys that place a view in its parent. They go on the outer (shadow) layer so the
 * wrapper takes the space the user's view would have taken.
 */
const OUTER_KEYS = new Set<string>([
  'position', 'top', 'right', 'bottom', 'left', 'start', 'end',
  'inset', 'insetBlock', 'insetBlockStart', 'insetBlockEnd', 'insetInline', 'insetInlineStart', 'insetInlineEnd',
  'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'marginStart', 'marginEnd',
  'marginHorizontal', 'marginVertical', 'marginBlock', 'marginBlockStart', 'marginBlockEnd',
  'marginInline', 'marginInlineStart', 'marginInlineEnd',
  'flex', 'flexGrow', 'flexShrink', 'flexBasis', 'alignSelf',
  'width', 'height', 'minWidth', 'maxWidth', 'minHeight', 'maxHeight', 'aspectRatio',
  'zIndex', 'display', 'transform', 'transformOrigin',
]);

/** The outer layer needs the same corners so the shadow follows the shape. */
const RADIUS_KEYS = [
  'borderRadius',
  'borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomLeftRadius', 'borderBottomRightRadius',
  'borderTopStartRadius', 'borderTopEndRadius', 'borderBottomStartRadius', 'borderBottomEndRadius',
  'borderStartStartRadius', 'borderStartEndRadius', 'borderEndStartRadius', 'borderEndEndRadius',
  'borderCurve',
] as const;

export function pickRadius(flat: ViewStyle): ViewStyle {
  const out: Record<string, unknown> = {};
  for (const k of RADIUS_KEYS) if ((flat as Record<string, unknown>)[k] !== undefined) out[k] = (flat as Record<string, unknown>)[k];
  return out as ViewStyle;
}

/**
 * Split a flattened style into
 *   outer: layout (position, margin, size, flex, transform) + corner radii
 *   inner: everything else (background, border, padding, children layout, …)
 */
export function splitStyle(flat: ViewStyle | null | undefined): { outer: ViewStyle; inner: ViewStyle } {
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};
  if (flat) {
    for (const [k, v] of Object.entries(flat)) {
      if (v === undefined) continue;
      (OUTER_KEYS.has(k) ? outer : inner)[k] = v;
    }
  }
  Object.assign(outer, pickRadius((flat || {}) as ViewStyle));
  return { outer: outer as ViewStyle, inner: inner as ViewStyle };
}
