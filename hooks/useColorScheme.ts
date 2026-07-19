import { useColorScheme as useRNColorScheme } from "react-native";

// React Native 0.86 added "unspecified" to ColorSchemeName. Normalize to the
// two themes the app supports so Colors[...] lookups stay typed.
export function useColorScheme(): "light" | "dark" {
  const colorScheme = useRNColorScheme();
  return colorScheme === "dark" ? "dark" : "light";
}
