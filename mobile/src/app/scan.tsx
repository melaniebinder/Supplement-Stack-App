import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { labelToProduct, parseLabel, type LabelRow } from "../../../src/engine/label-parser";
import { ingById, kb } from "../kb";
import { newKey, useStack } from "../stack";
import { tap } from "../native/haptics";
import { Button, Card, Chip, Field, T, ToggleRow } from "../ui/components";
import { space, useTheme } from "../ui/theme";

// A synthetic multivitamin panel for demos and the Simulator (not a real product).
const SAMPLE = `Supplement Facts
Serving Size 1 Tablet
Amount Per Serving % Daily Value
Vitamin A (as retinyl acetate and 50% as beta-carotene) 900 mcg RAE 100%
Vitamin C (as ascorbic acid) 90 mg 100%
Vitamin D3 (as cholecalciferol) 25 mcg (1,000 IU) 125%
Vitamin B6 (as pyridoxine HCl) 2 mg 118%
Folate 680 mcg DFE (400 mcg folic acid) 170%
Vitamin B12 (as cyanocobalamin) 6 mcg 250%
Iron (as ferrous fumarate) 18 mg 100%
Zinc (as zinc oxide) 11 mg 100%
Copper (as cupric oxide) 0.9 mg 100%
Energy Blend 120 mg †`;

type EditableRow = LabelRow & { include: boolean; amountText: string };

export default function Scan() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setState } = useStack();
  const [text, setText] = useState("");
  const [stage, setStage] = useState<"read" | "confirm">("read");
  const [rows, setRows] = useState<EditableRow[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [servings, setServings] = useState(1);

  const read = () => {
    const parsed = parseLabel(kb, text);
    setRows(parsed.rows.map((r) => ({ ...r, include: r.status === "matched", amountText: r.amount != null ? String(Math.round(r.amount * 100) / 100) : "" })));
    setWarnings(parsed.warnings);
    setName(parsed.servingSize ? `Scanned product (${parsed.servingSize})` : "Scanned product");
    setStage("confirm");
  };

  const matched = rows.filter((r) => r.status === "matched");
  const unchecked = rows.filter((r) => r.status !== "matched");
  const included = matched.filter((r) => r.include);
  const product = useMemo(() => labelToProduct(name, included.map((r) => {
    const v = parseFloat(r.amountText.replace(",", "."));
    return { ...r, amount: Number.isFinite(v) ? v : undefined };
  }), servings), [name, included, servings]);

  const add = () => {
    tap();
    setState({ ...state, products: [...state.products, { ...product, key: newKey() }] });
    router.back();
  };

  if (stage === "read") {
    return (
      <ScrollView style={{ backgroundColor: c.bg }} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: space.xl, paddingBottom: insets.bottom + space.xxl }}>
        <T v="title" style={{ fontSize: 30, lineHeight: 36 }}>Scan a label</T>
        <T v="muted" style={{ marginTop: space.s }}>Read the Supplement Facts panel with your camera. The text stays on this phone.</T>
        {[
          "Tap the box below.",
          "Tap Scan Text: the camera icon above the keyboard, or long-press the box and choose Scan Text.",
          "Point at the Supplement Facts panel, then tap Insert.",
        ].map((s, i) => (
          <View key={s} style={{ flexDirection: "row", gap: space.m, marginTop: space.m }}>
            <T v="label" style={{ color: c.accent, width: 18 }}>{i + 1}</T>
            <T v="body" style={{ flex: 1 }}>{s}</T>
          </View>
        ))}
        <Field value={text} onChangeText={setText} multiline placeholder="Scanned label text appears here. You can also paste it."
          accessibilityLabel="Label text" autoCorrect={false} autoCapitalize="none"
          style={{ minHeight: 200, marginTop: space.l, textAlignVertical: "top", fontSize: 14, lineHeight: 20 }} />
        <View style={{ marginTop: space.l, gap: space.s }}>
          <Button title="Read label" onPress={read} disabled={!text.trim()} />
          <Button kind="ghost" title="Try a sample label" onPress={() => setText(SAMPLE)} />
        </View>
        <T v="label" style={{ marginTop: space.l }}>Scan Text needs iOS 15 or later. In the Simulator, paste the text instead.</T>
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: space.xl, paddingBottom: 150 + insets.bottom }}>
        <T v="title" style={{ fontSize: 30, lineHeight: 36 }}>Check what we found</T>
        <T v="muted" style={{ marginTop: space.s }}>Fix any amount, and switch off anything that's wrong. Nothing is added until you confirm.</T>
        {warnings.map((w) => <Card key={w}><T v="body">{w}</T></Card>)}

        <T v="label" style={{ marginTop: space.xl }}>PRODUCT NAME</T>
        <Field value={name} onChangeText={setName} style={{ marginTop: space.s }} accessibilityLabel="Product name" />
        <T v="label" style={{ marginTop: space.l }}>SERVINGS PER DAY</T>
        <View style={{ flexDirection: "row", gap: space.s, marginTop: space.s }}>
          {[1, 2, 3, 4].map((k) => <Chip key={k} label={String(k)} selected={servings === k} onPress={() => setServings(k)} />)}
        </View>

        <T v="h2" style={{ marginTop: space.xl }}>Found ({matched.length})</T>
        {matched.length === 0 && <T v="muted" style={{ marginTop: space.s }}>None of the lines matched a supplement we cover.</T>}
        {matched.map((r, i) => {
          const idx = rows.indexOf(r);
          const ing = ingById.get(r.ingredient!);
          return (
            <Card key={`${r.ingredient}-${r.form ?? ""}-${i}`}>
              <ToggleRow label={`${ing?.name ?? r.name}${r.form ? ` (${r.form})` : ""}`} value={r.include}
                onChange={(v) => setRows(rows.map((x, j) => (j === idx ? { ...x, include: v } : x)))} />
              <View style={{ flexDirection: "row", alignItems: "center", gap: space.s, opacity: r.include ? 1 : 0.4 }}>
                <Field value={r.amountText} keyboardType="decimal-pad" width={110} editable={r.include} accessibilityLabel={`${ing?.name} amount`}
                  onChangeText={(t) => setRows(rows.map((x, j) => (j === idx ? { ...x, amountText: t } : x)))} style={{ paddingVertical: 7 }} />
                <T v="muted">{r.unit} per serving</T>
              </View>
              <T v="label" style={{ marginTop: space.s }}>Label: “{r.raw}”{r.note ? ` · ${r.note}` : ""}</T>
            </Card>
          );
        })}

        {unchecked.length > 0 && (
          <>
            <T v="h2" style={{ marginTop: space.xl }}>Not checked ({unchecked.length})</T>
            <T v="muted" style={{ marginTop: space.xs }}>Shown so nothing is hidden. These aren't in our {kb.ingredients.length}-supplement set, or the label doesn't give amounts.</T>
            {unchecked.map((r, i) => (
              <View key={`${r.name}-${i}`} style={{ paddingVertical: space.s, borderBottomWidth: 1, borderBottomColor: c.line }}>
                <T v="body">{r.name}{r.printed ? `  ·  ${r.printed}` : ""}</T>
                {r.note && <T v="label">{r.note}</T>}
              </View>
            ))}
          </>
        )}
      </ScrollView>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: space.l, paddingBottom: insets.bottom + space.m, backgroundColor: c.bg, borderTopWidth: 1, borderTopColor: c.line, gap: space.s }}>
        <Button title={`Add to my stack (${included.length} ingredient${included.length === 1 ? "" : "s"}${servings > 1 ? ` × ${servings}` : ""})`} onPress={add} disabled={included.length === 0} />
        <Button kind="ghost" title="Scan again" onPress={() => setStage("read")} />
      </View>
    </View>
  );
}

