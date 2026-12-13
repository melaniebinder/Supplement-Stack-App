import { useColorScheme } from "react-native";

// Same "editorial wellness" tokens as the web app (D-029), adapted for native.
const light = {
  bg: "#f6f2ec", surface: "#fbf9f5", sunken: "#efe9e0", ink: "#2a2622", muted: "#6e665d", line: "#e2d9cc",
  accent: "#4b6a55", accentInk: "#fbf9f5", risk: "#a3402c", caution: "#946323", positive: "#4b6a55",
};
const dark: typeof light = {
  bg: "#1a1714", surface: "#211d19", sunken: "#2a2520", ink: "#efe8de", muted: "#a89f93", line: "#3a332c",
  accent: "#9cbca6", accentInk: "#14110e", risk: "#e58b74", caution: "#d9a65c", positive: "#9cbca6",
};
export type Colors = typeof light;

export const fonts = {
  serif: "Newsreader_400Regular",
  serifItalic: "Newsreader_400Regular_Italic",
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
  sansBold: "Inter_600SemiBold",
};

export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 36 };
export const radius = 14;

export function useTheme() {
  const scheme = useColorScheme();
  return { c: scheme === "dark" ? dark : light, dark: scheme === "dark" };
}
