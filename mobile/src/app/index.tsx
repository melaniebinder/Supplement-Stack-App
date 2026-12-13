import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, Disclaimer, T } from "../ui/components";
import { kb } from "../kb";
import { space, useTheme } from "../ui/theme";

export default function Home() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: space.xl, paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.xxl }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <T v="h3" style={{ fontFamily: "Newsreader_400Regular", fontSize: 18 }}>Supplement Stack</T>
        <Pressable onPress={() => router.push("/about")} accessibilityRole="link" hitSlop={10}>
          <T v="muted" style={{ color: c.accent }}>About</T>
        </Pressable>
      </View>

      <T v="eyebrow" style={{ marginTop: space.xxl }}>Evidence-graded supplement check</T>
      <T v="title" style={{ marginTop: space.s }}>Find out which supplements you actually need.</T>
      <T v="muted" style={{ marginTop: space.m, fontSize: 16, lineHeight: 24 }}>
        See what the evidence says, what food or habits could replace, and how to take the rest safely together. Every flag links to its source.
      </T>

      <T v="label" style={{ marginTop: space.xxl }}>SEE AN EXAMPLE</T>
      {kb.examples.map((e) => {
        const [name, ...rest] = e.persona.split(",");
        return (
          <Card key={e.id} onPress={() => router.push(`/results/${e.id}`)} accessibilityLabel={`See ${name}'s results`}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <View style={{ flexShrink: 1 }}>
                <T v="h3">{name}</T>
                <T v="muted">{rest.join(",").trim().replace(/"/g, "")}</T>
              </View>
              <T v="h3" style={{ color: c.accent }}>›</T>
            </View>
          </Card>
        );
      })}

      <Card>
        <T v="h3">Check your own stack</T>
        <T v="muted">Coming next: add your supplements, multivitamin and medications, just like on the web.</T>
      </Card>

      <Disclaimer />
      <T v="label" style={{ marginTop: space.l }}>
        {kb.ingredients.length} supplements · {kb.interactions.length} interactions · {Object.values(kb.sources).filter((s) => s.verified).length} verified sources
      </T>
    </ScrollView>
  );
}
