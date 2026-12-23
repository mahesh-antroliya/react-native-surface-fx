# react-native-surface-fx

Glow, elevation, neumorphism, inner shadows and filters for React Native, built only on the built-in **`boxShadow`** and **`filter`** styles.

No native code, no dependencies, and no `pod install`. Works in Expo Go.

<img src="docs/demo.gif" width="320" alt="Screen recording on iOS: glowing cards with one pulsing, pressable buttons, elevation levels, neumorphic surfaces and filter presets" />

<sub>Recorded on the iOS simulator with React Native 0.89 (<a href="example/App.js">example/App.js</a>).</sub>

```sh
npm install react-native-surface-fx
```

Requires **React Native 0.76+ with the New Architecture**, which is when `boxShadow` and `filter` arrived.

## Components

```tsx
import { GlowView, PressableSurface, ElevatedView, NeumorphicView, InnerShadowView, FilterView } from 'react-native-surface-fx';
```

### `GlowView`

A colored glow around any view. With `pulse`, it breathes in and out.

<img src="docs/glow.png" width="400" alt="Three dark cards with purple, cyan (pulsing) and strong pink glows" />

```tsx
<GlowView color="#00e0ff" pulse style={{ borderRadius: 18, padding: 20, backgroundColor: '#161a2e' }}>
  <Text>Live</Text>
</GlowView>
```

| Prop | Default | |
|---|---|---|
| `color` | `#7c5cff` | |
| `intensity` | `1` | 0 to 2 |
| `radius` | `16` | blur radius |
| `spread` | `0` | grow or shrink the glow |
| `pulse` | `false` | `true` or `{ duration, minOpacity }`. Runs on the native driver and stops when the user has turned on Reduce Motion. |

### `PressableSurface`

A `Pressable` that feels physical:
- When pressed, the shadow sinks, the surface darkens slightly and it scales down a little.
- When disabled, it greys out.
- It can glow while pressed or focused.

<img src="docs/pressables.png" width="400" alt="A white button, a navy button with a cyan glow, and a greyed-out disabled button" />

```tsx
<PressableSurface onPress={save} glowColor="#7c5cff" style={{ borderRadius: 14, padding: 14, backgroundColor: '#fff' }}>
  <Text>Save</Text>
</PressableSurface>
```

| Prop | Default | |
|---|---|---|
| `elevation` / `pressedElevation` | `4` / `1` | 0 to 24 |
| `highlight` | `0.92` | brightness while pressed; above 1 lightens |
| `pressScale` | `0.98` | `1` turns it off |
| `glowColor`, `glowOnInteraction` | none, `true` | glow only while pressed or focused, or always |
| `disabledFilter` | `'disabled'` | a preset, a `{ filter, fallback }` object, or `null` |

All `Pressable` props are passed through. `children` can be a function of `{ pressed, focused }`.

### `ElevatedView`

Elevation that looks the same on iOS and Android, unlike the old `shadow*` props and Android's `elevation`.

<img src="docs/elevation.png" width="400" alt="Four white tiles at elevation 1, 4, 12 and 24, with shadows getting deeper" />

```tsx
<ElevatedView level={8} style={{ borderRadius: 16, backgroundColor: '#fff' }} />
```

### `NeumorphicView`

A surface that looks raised from its background (`raised`), pressed into it (`pressed`), or level with it (`flat`). The highlight and shade colors are worked out from the background color.

<img src="docs/neumorphic.png" width="400" alt="Raised, pressed and round soft-UI tiles above an inner-shadow text field" />

```tsx
<NeumorphicView variant="raised" background="#e0e5ec" style={{ borderRadius: 20, padding: 24 }} />
```

Neumorphism only works when the view's background matches its parent's.

### `InnerShadowView`

A shadow inside the view, useful for wells and text fields. It's the text field in the `NeumorphicView` screenshot above.

```tsx
<InnerShadowView blur={10} opacity={0.3} style={{ borderRadius: 14, height: 48, backgroundColor: '#e0e5ec' }} />
```

### `FilterView`

Applies a filter to a view and its children. Each preset falls back sensibly on platforms that can't render it.

<img src="docs/filters.png" width="400" alt="Eight tiles showing the none, dimmed, highlight, pressed, disabled, noir, vintage and frosted presets on iOS" />

<sub>On iOS, as shown, <code>noir</code> and <code>vintage</code> are unchanged and <code>disabled</code>/<code>frosted</code> fade, because iOS only supports brightness and opacity filters.</sub>

```tsx
<FilterView filter="disabled">…</FilterView>
<FilterView filter={[{ grayscale: 1 }, { brightness: 0.8 }]} fallback={[{ opacity: 0.5 }]}>…</FilterView>
```

| Preset | Android | iOS |
|---|---|---|
| `dimmed`, `highlight`, `pressed` | brightness | same |
| `disabled` | grayscale + faded | faded |
| `noir`, `vintage` | grayscale/sepia looks | no change |
| `frosted` | blur (Android 12+) | faded (also Android 11 and older) |

## Platform support

These limits come from React Native itself, and the components already account for them:

- **iOS only supports `brightness` and `opacity` filters.** Everything else is Android-only. `blur` and `dropShadow` need Android 12+.
- **Outset shadows need Android 9+; inset shadows need Android 10+.** On older devices, `NeumorphicView variant="pressed"` and `InnerShadowView` render without the shadow.
- **A `filter` clips its children to the view's bounds.** That is why `PressableSurface` puts the shadow and the filter on separate layers. If something in a `FilterView` needs to overflow, such as a badge, move it outside.

## Helpers

The recipes are plain functions, so you can use them in your own styles:

```ts
import { glow, elevation, neumorphic, innerShadow, resolveFilter, presets } from 'react-native-surface-fx';
import { Platform } from 'react-native';

const style = {
  boxShadow: [...elevation(6), ...glow({ color: '#ff3d81', intensity: 0.6 })],
  filter: resolveFilter(presets.disabled, Platform),
};
```

Color utilities are exported too: `fade`, `withAlpha`, `mix`, `lighten`, `darken` and `parseColor`. They handle hex, `rgb()`/`rgba()` and common color names. Anything else, such as `PlatformColor`, is passed through unchanged.

## Example

[`example/App.js`](example/App.js) is the screen in the recording. Each section (`Glow`, `Pressables`, `Elevation`, `Neumorphic`, `Filters`) is exported separately, and the default export renders them all. Drop it into any React Native 0.76+ app.

## License

MIT
