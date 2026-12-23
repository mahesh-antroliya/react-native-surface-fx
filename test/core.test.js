// Tests run against the compiled output in lib/ (npm test builds first).
// Only modules without react-native runtime imports are loaded here.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseColor, fade, withAlpha, mix, lighten, darken } = require('../lib/color');
const { elevation, glow, neumorphic, innerShadow } = require('../lib/shadows');
const { resolveFilter, isFilterSupported, presets } = require('../lib/filters');
const { splitStyle } = require('../lib/style');

const IOS = { OS: 'ios', Version: '18.0' };
const ANDROID_11 = { OS: 'android', Version: 30 };
const ANDROID_14 = { OS: 'android', Version: 34 };

test('parseColor', () => {
  assert.deepEqual(parseColor('#fff'), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor('#00000080'), { r: 0, g: 0, b: 0, a: 128 / 255 });
  assert.deepEqual(parseColor('rgba(10, 20, 30, 0.5)'), { r: 10, g: 20, b: 30, a: 0.5 });
  assert.deepEqual(parseColor('rgb(10 20 30 / 50%)'), { r: 10, g: 20, b: 30, a: 0.5 });
  assert.deepEqual(parseColor('White'), { r: 255, g: 255, b: 255, a: 1 });
  assert.equal(parseColor('hsl(0, 0%, 0%)'), null);
  assert.equal(parseColor({ semantic: ['label'] }), null); // PlatformColor
  assert.equal(parseColor('#12345'), null);
});

test('alpha and mixing', () => {
  assert.equal(fade('#ff0000', 0.5), 'rgba(255, 0, 0, 0.5)');
  assert.equal(fade('rgba(255, 0, 0, 0.5)', 0.5), 'rgba(255, 0, 0, 0.25)');
  assert.equal(withAlpha('#ff000080', 1), 'rgba(255, 0, 0, 1)');
  assert.equal(mix('#000000', '#ffffff', 0.5), 'rgba(128, 128, 128, 1)');
  assert.equal(lighten('#000000', 1), 'rgba(255, 255, 255, 1)');
  assert.equal(darken('#ffffff', 1), 'rgba(0, 0, 0, 1)');
  const platformColor = { semantic: ['label'] };
  assert.equal(fade(platformColor, 0.5), platformColor); // passed through unchanged
  assert.equal(mix(platformColor, '#fff', 0.5), null);
});

test('elevation', () => {
  assert.deepEqual(elevation(0), []);
  const e4 = elevation(4);
  assert.equal(e4.length, 2);
  assert.ok(e4.every((s) => s.offsetX === 0 && !s.inset));
  // higher = further and softer
  const e16 = elevation(16);
  assert.ok(e16[0].offsetY > e4[0].offsetY && e16[0].blurRadius > e4[0].blurRadius);
  assert.deepEqual(elevation(99), elevation(24)); // clamped
  assert.match(String(elevation(8, '#123456')[0].color), /^rgba\(18, 52, 86, 0\.\d+\)$/);
});

test('glow', () => {
  const g = glow({ color: '#00e0ff' });
  assert.equal(g.length, 3);
  assert.ok(g.every((s) => s.offsetX === 0 && s.offsetY === 0));
  assert.ok(g[0].blurRadius < g[1].blurRadius && g[1].blurRadius < g[2].blurRadius);
  assert.deepEqual(glow({ color: '#fff', intensity: 0 }), []);
  assert.deepEqual(glow({ color: '#fff', radius: 0 }), []);
  assert.equal(glow({ color: '#ffffff', intensity: 2 })[0].color, 'rgba(255, 255, 255, 1)'); // capped at 1
});

test('neumorphic', () => {
  const raised = neumorphic({ background: '#e0e5ec' });
  assert.equal(raised.length, 2);
  assert.deepEqual([raised[0].offsetX, raised[0].offsetY, raised[1].offsetX, raised[1].offsetY], [-6, -6, 6, 6]);
  assert.ok(raised.every((s) => !s.inset));
  // highlight is lighter than the shade
  const light = parseColor(raised[0].color);
  const dark = parseColor(raised[1].color);
  assert.ok(light.r > dark.r);
  assert.ok(neumorphic({ background: '#e0e5ec', variant: 'pressed' }).every((s) => s.inset === true));
  assert.deepEqual(neumorphic({ background: '#e0e5ec', variant: 'flat' }), []);
  // Unparseable background falls back to white/black shadows
  const pc = neumorphic({ background: { semantic: ['systemBackground'] } });
  assert.match(String(pc[0].color), /^rgba\(255, 255, 255/);
  assert.match(String(pc[1].color), /^rgba\(0, 0, 0/);
});

test('innerShadow', () => {
  assert.deepEqual(innerShadow(), [{ offsetX: 0, offsetY: 2, blurRadius: 8, spreadDistance: 0, color: 'rgba(0, 0, 0, 0.25)', inset: true }]);
});

test('filter support follows the React Native docs', () => {
  assert.equal(isFilterSupported('brightness', IOS), true);
  assert.equal(isFilterSupported('opacity', IOS), true);
  assert.equal(isFilterSupported('grayscale', IOS), false);
  assert.equal(isFilterSupported('grayscale', ANDROID_11), true);
  assert.equal(isFilterSupported('blur', ANDROID_11), false);
  assert.equal(isFilterSupported('blur', ANDROID_14), true);
  assert.equal(isFilterSupported('dropShadow', ANDROID_14), true);
});

test('resolveFilter picks the fallback where needed', () => {
  assert.deepEqual(resolveFilter(presets.disabled, ANDROID_14), [{ grayscale: 1 }, { opacity: 0.5 }]);
  assert.deepEqual(resolveFilter(presets.disabled, IOS), [{ opacity: 0.45 }]);
  assert.deepEqual(resolveFilter(presets.frosted, ANDROID_11), [{ opacity: 0.35 }]);
  assert.deepEqual(resolveFilter(presets.frosted, ANDROID_14), [{ blur: 8 }]);
  assert.deepEqual(resolveFilter(presets.noir, IOS), []);
  // Plain list without fallback keeps what is supported
  assert.deepEqual(resolveFilter([{ grayscale: 1 }, { brightness: 0.8 }], IOS), [{ brightness: 0.8 }]);
  assert.deepEqual(resolveFilter(null, IOS), []);
  // Every preset only uses brightness/opacity on iOS
  for (const p of Object.values(presets)) {
    assert.ok(resolveFilter(p, IOS).every((f) => 'brightness' in f || 'opacity' in f));
  }
});

test('splitStyle puts layout outside and visuals inside, radii on both', () => {
  const { outer, inner } = splitStyle({
    margin: 8,
    flex: 1,
    width: 200,
    transform: [{ rotate: '2deg' }],
    backgroundColor: '#fff',
    padding: 12,
    borderWidth: 1,
    borderRadius: 16,
    alignItems: 'center',
  });
  assert.deepEqual(outer, { margin: 8, flex: 1, width: 200, transform: [{ rotate: '2deg' }], borderRadius: 16 });
  assert.deepEqual(inner, { backgroundColor: '#fff', padding: 12, borderWidth: 1, borderRadius: 16, alignItems: 'center' });
  assert.deepEqual(splitStyle(undefined), { outer: {}, inner: {} });
});
