import type { ColorValue } from 'react-native';

export type RGBA = { r: number; g: number; b: number; a: number };

const NAMED: Record<string, string> = {
  black: '#000000',
  white: '#ffffff',
  transparent: '#00000000',
  red: '#ff0000',
  green: '#008000',
  blue: '#0000ff',
  gray: '#808080',
  grey: '#808080',
  orange: '#ffa500',
  purple: '#800080',
  yellow: '#ffff00',
  cyan: '#00ffff',
  magenta: '#ff00ff',
  pink: '#ffc0cb',
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/**
 * Parse #rgb, #rgba, #rrggbb, #rrggbbaa, rgb(), rgba() and a few named colors.
 * Returns null for anything else (PlatformColor, hsl(), unknown names), so callers
 * can fall back to using the color unchanged.
 */
export function parseColor(input: ColorValue | null | undefined): RGBA | null {
  if (typeof input !== 'string') return null;
  const s = input.trim().toLowerCase();
  if (NAMED[s]) return parseColor(NAMED[s]);

  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
    if (h.length !== 6 && h.length !== 8) return null;
    const n = parseInt(h.slice(0, 6), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1 };
  }

  m = s.match(/^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*(?:[,/]\s*([\d.]+%?)\s*)?\)$/);
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: clamp(+m[1], 0, 255), g: clamp(+m[2], 0, 255), b: clamp(+m[3], 0, 255), a: clamp(a, 0, 1) };
  }
  return null;
}

export function toRgbaString({ r, g, b, a }: RGBA): string {
  return `rgba(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}, ${Math.round(clamp(a, 0, 1) * 1000) / 1000})`;
}

/** Multiply a color's alpha by `factor`. Unparseable colors are returned unchanged. */
export function fade(color: ColorValue, factor: number): ColorValue {
  const c = parseColor(color);
  return c ? toRgbaString({ ...c, a: c.a * clamp(factor, 0, 1) }) : color;
}

/** Set a color's alpha. Unparseable colors are returned unchanged. */
export function withAlpha(color: ColorValue, alpha: number): ColorValue {
  const c = parseColor(color);
  return c ? toRgbaString({ ...c, a: clamp(alpha, 0, 1) }) : color;
}

/** Mix two colors; t = 0 gives `a`, t = 1 gives `b`. Returns null if either is unparseable. */
export function mix(a: ColorValue, b: ColorValue, t: number): string | null {
  const x = parseColor(a);
  const y = parseColor(b);
  if (!x || !y) return null;
  const k = clamp(t, 0, 1);
  return toRgbaString({
    r: x.r + (y.r - x.r) * k,
    g: x.g + (y.g - x.g) * k,
    b: x.b + (y.b - x.b) * k,
    a: x.a + (y.a - x.a) * k,
  });
}

export const lighten = (color: ColorValue, t: number) => mix(color, '#ffffff', t);
export const darken = (color: ColorValue, t: number) => mix(color, '#000000', t);
