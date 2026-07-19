# Expo SDK 54 → 57 Upgrade Notes

Upgrade date: 2026-07-19. Dependency versions were aligned with the
[Platano](https://github.com/Code-with-Beto/platano) template (already on SDK 57)
plus `npx expo install --fix`.

Verification after the upgrade: `npx tsc --noEmit` clean, `npx expo lint` 0 errors,
`npx jest` 4/4 tests passing (snapshot unchanged), `npx expo-doctor` 20/20 checks.

## Version changes

| Package | Before | After |
| --- | --- | --- |
| expo | 54.0.x | ^57.0.0 (57.0.7) |
| react / react-dom | 19.1.0 | 19.2.3 |
| react-native | 0.81.4 | 0.86.0 |
| react-native-reanimated | ~4.1.0 | 4.5.0 |
| react-native-worklets | 0.5.1 | 0.10.0 |
| react-native-gesture-handler | ~2.28.0 | ~2.32.0 |
| react-native-safe-area-context | ~5.6.0 | ~5.7.0 |
| react-native-screens | ~4.16.0 | 4.25.2 |
| react-native-web | ^0.21.0 | ^0.21.2 |
| react-native-webview | 13.15.0 | 13.16.1 |
| expo-* packages | individual versions (e.g. expo-blur 15.x) | **all aligned to 57.x** |
| typescript | ^5.3.3 | 6.0.3 |
| @types/react | ~19.1.10 | ~19.2.17 |
| jest-expo | ~54.0.11 | ~57.0.2 |
| @testing-library/react-native | ^12.9.0 | 13.3.3 |
| react-test-renderer | 18.3.1 | 19.2.3 (must match React exactly) |
| eslint / eslint-config-expo | (implicit) | ^9.25.0 / ~57.0.0 (now explicit devDeps) |
| @react-navigation/native, @react-navigation/bottom-tabs | ^7.x | **removed** (see below) |

Note: starting with SDK 57, every `expo-*` package is version-aligned with the SDK
(`expo-blur@57.x`, `expo-router@57.x`, ...), which makes mismatches much easier to spot.

## Breaking changes we had to fix

### 1. Reanimated 4.5: `.value` → `.get()` / `.set()`

`eslint-config-expo@57` enables the React Compiler lint rules
(`react-hooks/immutability`), which flag direct mutation of shared values
(`scale.value = withSpring(1.3)`) as errors. Reanimated's recommended,
compiler-compatible API is `.get()`/`.set()`:

```tsx
// Before
scale.value = withSpring(1.5);
const style = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));

// After
scale.set(withSpring(1.5));
const style = useAnimatedStyle(() => ({
  transform: [{ scale: scale.get() }],
}));
```

Applied across `gestures-animations.tsx`, `HelloWave.tsx`, and `ParallaxScrollView.tsx`.
Behavior is identical; this is a pure API rename that keeps the linter (and the
React Compiler, when enabled) happy.

### 2. Reanimated 4.5: `useAnimatedStyle` returns an opaque handle type

The return value of `useAnimatedStyle` is now typed as `AnimatedStyleHandle`, which
is **not** assignable to a plain `ViewStyle`. Components that accept an animated
style as a prop need the `AnimatedStyle` type:

```tsx
// Before
const Box = ({ style }: { style?: ViewStyle }) => (
  <Animated.View style={StyleSheet.compose(baseStyle, style) as ViewStyle} />
);

// After
import Animated, { AnimatedStyle } from "react-native-reanimated";
import { StyleProp, ViewStyle } from "react-native";

const Box = ({ style }: { style?: StyleProp<AnimatedStyle<ViewStyle>> }) => (
  <Animated.View style={[baseStyle, style]} />
);
```

This also removed the old `as ViewStyle` cast hack.

### 3. Reanimated: `useScrollViewOffset` renamed to `useScrollOffset`

The old name still works as a deprecated alias, but we renamed it in
`ParallaxScrollView.tsx`:

```tsx
// Before
const scrollOffset = useScrollViewOffset(scrollRef);
// After
const scrollOffset = useScrollOffset(scrollRef);
```

### 4. expo-router 57 vendors React Navigation

expo-router no longer depends on `@react-navigation/*` — it ships its own fork.
This is more than a types problem: hooks like `useBottomTabBarHeight` imported from
`@react-navigation/bottom-tabs` read a **different React context** than the one
expo-router's navigators provide, so they break at runtime. All imports moved to
expo-router's exports and both `@react-navigation/native` and
`@react-navigation/bottom-tabs` were removed from `package.json`:

```tsx
// Before
import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { BottomTabBarButtonProps, useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { PlatformPressable } from "@react-navigation/elements";
import { Tabs } from "expo-router";

// After
import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router";
import { type BottomTabBarButtonProps, useBottomTabBarHeight, Tabs } from "expo-router/js-tabs";
import { PlatformPressable } from "expo-router/react-navigation";
```

(`Tabs` from plain `expo-router` still works but is deprecated in favor of
`expo-router/js-tabs`.)

### 5. React Native 0.86: `ColorSchemeName` includes `"unspecified"`

`useColorScheme()` from `react-native` can now return `"unspecified"`, so
`colorScheme ?? "light"` no longer narrows to `"light" | "dark"` and
`Colors[colorScheme]` lookups fail to type-check. Fixed centrally in the
`useColorScheme` hooks so every consumer stays typed:

```ts
// hooks/useColorScheme.ts
export function useColorScheme(): "light" | "dark" {
  const colorScheme = useRNColorScheme();
  return colorScheme === "dark" ? "dark" : "light";
}
```

(Same normalization in `useColorScheme.web.ts` after hydration.)

### 6. React Native: `SafeAreaView` deprecated

RN's built-in `SafeAreaView` logs a deprecation warning and will be removed in a
future release. Swapped to `react-native-safe-area-context` (already a dependency)
in `index.tsx`, `chat.tsx`, and `gestures-animations.tsx`:

```tsx
// Before
import { SafeAreaView } from "react-native";
// After
import { SafeAreaView } from "react-native-safe-area-context";
```

### 7. expo-status-bar now requires its config plugin

`expo install --fix` can't edit a dynamic `app.config.ts`, so this was added by hand:

```ts
plugins: [
  // ...
  "expo-status-bar",
],
```

### 8. expo-symbols: `name` can be a per-platform object

`SymbolViewProps["name"]` is now `SFSymbol | { ios?, android?, web? }`, so it can't
directly key a `Record` anymore. In `IconSymbol.tsx`:

```ts
// Before
Record<SymbolViewProps["name"], MaterialIconName>
// After
Record<Extract<SymbolViewProps["name"], string>, MaterialIconName>
```

Also, the icon `style` prop is `StyleProp<TextStyle>` now (vector icons are text),
which SDK 57's stricter `TextStyle` typing surfaced.

### 9. Typed routes are stricter about `href`

`ExternalLink`'s `href: string` no longer satisfies `Link`'s typed `href`.
Matches the SDK 57 template now:

```ts
type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: Href & string };
```

### 10. TypeScript 6: jest globals no longer auto-included

With TS 6.0.3, `describe`/`it`/`expect` stopped resolving. Fixed by declaring the
types explicitly in `tsconfig.json`:

```json
"compilerOptions": {
  "types": ["jest"]
}
```

### 11. React 19: `react-test-renderer` no longer renders synchronously

`renderer.create(...).toJSON()` returns `null` (deprecated package, concurrent
rendering). Migrated the snapshot test to Testing Library, which is also what
expo-router 57 expects (`@testing-library/react-native >= 13.2` is a peer dep):

```tsx
// Before
import renderer from "react-test-renderer";
const tree = renderer.create(<ThemedText>hi</ThemedText>).toJSON();

// After
import { render } from "@testing-library/react-native";
const tree = render(<ThemedText>hi</ThemedText>).toJSON();
```

The existing snapshot passed unchanged, so the rendered output is identical.

### 12. ESLint 9 flat config

`expo lint` now runs ESLint 9, which refuses legacy `.eslintrc.js`. Replaced it
with `eslint.config.js` (flat config) using `eslint-config-expo/flat`, keeping the
testing-library rules scoped to test files. `eslint` and `eslint-config-expo` are
now explicit devDependencies.

## Not broken, but worth knowing

- **New arch:** already enabled (`newArchEnabled: true`), nothing to do.
- **SDK 57 default template** was restructured: `src/` directory, kebab-case file
  names, no more `HapticTab`/`IconSymbol`/`ParallaxScrollView` components. We kept
  this app's existing structure.
- **`bun.lockb` duplicates:** after the upgrade `expo-doctor` flagged duplicated
  `expo-constants`/`expo-font` copies in `node_modules`. A clean
  `rm -rf node_modules && bun install` fixed it (lockfile untouched).
