import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_400Regular_Italic } from "@expo-google-fonts/newsreader/400Regular_Italic";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { fonts, useTheme } from "../ui/theme";
import { StackProvider } from "../stack";

// Fonts are bundled with the app (nothing is fetched at runtime), matching the web app's privacy promise.
export default function RootLayout() {
  const { c, dark } = useTheme();
  const [loaded] = useFonts({ Newsreader_400Regular, Newsreader_400Regular_Italic, Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  if (!loaded) return null;
  return (
    <StackProvider>
      <StatusBar style={dark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.bg },
          headerTintColor: c.accent,
          headerTitleStyle: { fontFamily: fonts.sansBold, color: c.ink },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: c.bg },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="results/[id]" options={{ title: "Results", headerBackTitle: "Back" }} />
        <Stack.Screen name="about" options={{ title: "About", headerBackTitle: "Back" }} />
        <Stack.Screen name="check" options={{ title: "Your stack", headerBackTitle: "Back" }} />
        <Stack.Screen name="scan" options={{ title: "Scan a label", headerBackTitle: "Back" }} />
      </Stack>
    </StackProvider>
  );
}
