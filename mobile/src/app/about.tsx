import { ScrollView, View } from "react-native";
import { Disclaimer, Stat, T } from "../ui/components";
import { kb } from "../kb";
import { fonts, space, useTheme } from "../ui/theme";

const quotes = new Set(Object.values(kb.evidence).flat().map((e) => `${e.source}|${e.quote}`)).size;
const POINTS = [
  ["Supplements and medications, checked together", "Including combinations that only matter together."],
  ["A daily schedule that just works", "Every timing rule from drug labels, placed into one realistic day."],
  ["“You probably don't need this”", "When food or a habit has stronger evidence, you hear it plainly."],
  ["The evidence behind every answer", "Each flag opens to the exact quote it rests on, with a link."],
];

export default function About() {
  const { c } = useTheme();
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: space.xl, paddingBottom: space.xxl * 2 }}>
      <T v="eyebrow">About Supplement Stack</T>
      <T v="title" style={{ marginTop: space.s }}>A second opinion on your supplement shelf.</T>
      <T v="muted" style={{ marginTop: space.m, fontSize: 16, lineHeight: 24 }}>
        Check what you take against your medications, see what the evidence actually says, and find out what food or habits could do instead.
      </T>
      {POINTS.map(([h, b], i) => (
        <View key={h} style={{ marginTop: space.xl, borderTopWidth: 1, borderTopColor: c.line, paddingTop: space.m }}>
          <T v="label" style={{ color: c.accent }}>{String(i + 1).padStart(2, "0")}</T>
          <T v="h3" style={{ marginTop: space.xs }}>{h}</T>
          <T v="muted">{b}</T>
        </View>
      ))}
      <T v="h2" style={{ marginTop: space.xxl }}>Built on evidence you can check</T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.m }}>
        <Stat label="Supplements" value={kb.ingredients.length} />
        <Stat label="Interactions" value={kb.interactions.length} />
        <Stat label="Verified sources" value={Object.values(kb.sources).filter((s) => s.verified).length} />
        <Stat label="Stored quotes" value={quotes} />
      </View>
      <T v="h2" style={{ marginTop: space.xxl }}>Why I built this</T>
      <T v="body" style={{ marginTop: space.m, fontFamily: fonts.serif, fontSize: 19, lineHeight: 28 }}>
        Everywhere I looked, someone was selling one more supplement, when for most people, food already covers what they need. Then I started taking thyroid medication, and my pharmacist warned me that some of the supplements I took could interfere with it, something no supplement label or app had ever mentioned.
      </T>
      <T v="muted" style={{ marginTop: space.s }}>Melanie Binder, creator</T>
      <Disclaimer />
    </ScrollView>
  );
}
