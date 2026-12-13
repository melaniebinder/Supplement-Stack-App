import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GOALS, canCheck, ingById, kb, makeProduct, searchIngredients, unitsFor, type GoalId, type Ingredient, type Product } from "../kb";
import { newKey, useStack, type StackState } from "../stack";
import { Button, Card, Chip, Field, PickerSheet, T, ToggleRow } from "../ui/components";
import { space, useTheme } from "../ui/theme";
import { tap } from "../native/haptics";

function StepHeader({ num, title, hint }: { num: string; title: string; hint?: string }) {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: space.xxl, paddingTop: space.l, borderTopWidth: 1, borderTopColor: c.line }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: space.s }}>
        <T v="label">{num}</T>
        <T v="h2">{title}</T>
      </View>
      {hint && <T v="muted" style={{ marginTop: space.xs }}>{hint}</T>}
    </View>
  );
}

// ---------------------------------------------------------------- add a supplement
function AddSupplement({ onAdd }: { onAdd: (p: Product) => void }) {
  const { c } = useTheme();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<Ingredient | null>(null);
  const [amount, setAmount] = useState("");
  const [unitIndex, setUnitIndex] = useState(0);
  const matches = useMemo(() => (picked ? [] : searchIngredients(kb, q, 6)), [q, picked]);
  const units = picked ? unitsFor(picked) : [];

  const add = () => {
    if (!picked) return;
    onAdd(makeProduct(picked, { amount, unitIndex, query: q }));
    setQ(""); setPicked(null); setAmount(""); setUnitIndex(0);
  };

  return (
    <View style={{ marginTop: space.m }}>
      <Field value={q} onChangeText={(t) => { setQ(t); setPicked(null); }} placeholder="Search, e.g. magnesium, fish oil, whey"
        autoCorrect={false} autoCapitalize="none" returnKeyType="search" accessibilityLabel="Search supplements" />
      {matches.map((m) => (
        <Pressable key={m.id} onPress={() => { setPicked(m); setQ(m.name); }} accessibilityRole="button"
          style={({ pressed }) => ({ paddingVertical: 12, paddingHorizontal: space.m, borderBottomWidth: 1, borderBottomColor: c.line, backgroundColor: pressed ? c.sunken : "transparent" })}>
          <T v="body">{m.name}</T>
          <T v="label">{m.synonyms.slice(0, 3).join(", ")}</T>
        </Pressable>
      ))}
      {!picked && q.trim().length >= 2 && matches.length === 0 && (
        <T v="muted" style={{ marginTop: space.s }}>Not in our {kb.ingredients.length}-supplement set yet.</T>
      )}
      {picked && (
        <View style={{ marginTop: space.m, gap: space.s }}>
          <View style={{ flexDirection: "row", gap: space.s, alignItems: "center", flexWrap: "wrap" }}>
            <Field value={amount} onChangeText={setAmount} placeholder="Amount / day" keyboardType="decimal-pad" width={140} accessibilityLabel="Amount per day" />
            {units.map((u, i) => <Chip key={u.unit} label={u.unit} selected={i === unitIndex} onPress={() => setUnitIndex(i)} />)}
          </View>
          <Button title={`Add ${picked.name}`} onPress={add} />
          <T v="label">Leave the amount blank if you don't know it. We just can't check upper limits without it.</T>
        </View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------- one product in the list
function ProductRow({ p, onChange, onRemove }: { p: StackState["products"][number]; onChange: (p: StackState["products"][number]) => void; onRemove: () => void }) {
  const { c } = useTheme();
  const [whyOpen, setWhyOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const multi = p.ingredients.length > 1;
  const whyLabel = GOALS.find((g) => g.id === (p.why ?? ""))?.label ?? "Why? (optional)";
  return (
    <Card>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: space.s }}>
        <View style={{ flex: 1 }}>
          <T v="h3">{p.name}</T>
          {multi && (
            <Pressable onPress={() => setExpanded(!expanded)} hitSlop={8} accessibilityRole="button">
              <T v="muted" style={{ color: c.accent }}>{p.ingredients.length} ingredients · {expanded ? "hide" : "edit amounts"}</T>
            </Pressable>
          )}
          {!multi && p.ingredients[0]?.amount == null && <T v="label" style={{ marginTop: 2 }}>No amount, so upper limits aren't checked.</T>}
        </View>
        <Pressable onPress={onRemove} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Remove ${p.name}`}>
          <T v="body" style={{ color: c.muted }}>✕</T>
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", gap: space.s, marginTop: space.m, alignItems: "center", flexWrap: "wrap" }}>
        <Chip label={whyLabel} selected={!!p.why} onPress={() => setWhyOpen(true)} />
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <T v="muted">$</T>
          <Field value={p.monthly_cost != null ? String(p.monthly_cost) : ""} placeholder="/month" keyboardType="decimal-pad" width={90}
            onChangeText={(t) => { const v = parseFloat(t.replace(",", ".")); onChange({ ...p, monthly_cost: Number.isFinite(v) ? v : undefined }); }}
            accessibilityLabel={`Monthly cost of ${p.name}`} style={{ paddingVertical: 7 }} />
        </View>
      </View>
      {expanded && p.ingredients.map((r, i) => (
        <View key={`${r.ingredient}-${i}`} style={{ flexDirection: "row", alignItems: "center", gap: space.s, marginTop: space.s }}>
          <T v="body" style={{ flex: 1 }}>{ingById.get(r.ingredient)?.name}{r.form ? ` (${r.form})` : ""}</T>
          <Field value={r.amount != null ? String(r.amount) : ""} keyboardType="decimal-pad" width={90} style={{ paddingVertical: 7 }}
            accessibilityLabel={`${ingById.get(r.ingredient)?.name} amount`}
            onChangeText={(t) => { const v = parseFloat(t.replace(",", ".")); onChange({ ...p, ingredients: p.ingredients.map((x, j) => (j === i ? { ...x, amount: Number.isFinite(v) ? v : undefined } : x)) }); }} />
          <T v="label" style={{ width: 62 }}>{r.unit}</T>
        </View>
      ))}
      <PickerSheet visible={whyOpen} title={`Why do you take ${p.name}?`} selected={(p.why ?? "") as string}
        options={GOALS.map((g) => ({ value: g.id as string, label: g.id ? g.label : "No reason given" }))}
        onSelect={(v) => onChange({ ...p, why: (v || undefined) as GoalId | undefined })} onClose={() => setWhyOpen(false)} />
    </Card>
  );
}

// ---------------------------------------------------------------- screen
export default function Check() {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const { state, setState, reset } = useStack();
  const [medsOpen, setMedsOpen] = useState(false);
  const gate = canCheck(state);
  const add = (p: Product) => { tap(); setState({ ...state, products: [...state.products, { ...p, key: newKey() }] }); };
  const scr = state.profile.screening ?? {};
  const setScr = (k: keyof typeof scr, v: boolean) => setState({ ...state, profile: { ...state.profile, screening: { ...scr, [k]: v } } });
  const medLabel = (d: string) => kb.picklist.find((m) => m.drug_class === d)?.label ?? d;

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={{ padding: space.xl, paddingBottom: 140 + insets.bottom }}>
        <T v="title" style={{ fontSize: 30, lineHeight: 36 }}>Check your stack</T>
        <T v="muted" style={{ marginTop: space.s }}>Saved only on this phone. Nothing is sent anywhere.</T>

        <StepHeader num="01" title="Your supplements" />
        <AddSupplement onAdd={add} />
        <View style={{ marginTop: space.l, alignItems: "flex-start" }}>
          <Button kind="ghost" title="Scan a label" onPress={() => router.push("/scan")} accessibilityHint="Read a Supplement Facts panel with the camera" />
        </View>
        <T v="label" style={{ marginTop: space.l }}>OR START FROM A TYPICAL PRODUCT</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: space.s }} contentContainerStyle={{ gap: space.s }}>
          {kb.templates.map((t) => (
            <Chip key={t.id} label={`+ ${t.name.replace("Typical ", "")}`} onPress={() => add({ name: t.name, ingredients: t.ingredients.map((x) => ({ ...x })) })} />
          ))}
        </ScrollView>
        {state.products.length === 0
          ? <T v="muted" style={{ marginTop: space.l }}>Nothing added yet.</T>
          : state.products.map((p) => (
            <ProductRow key={p.key} p={p}
              onChange={(np) => setState({ ...state, products: state.products.map((x) => (x.key === p.key ? np : x)) })}
              onRemove={() => setState({ ...state, products: state.products.filter((x) => x.key !== p.key) })} />
          ))}

        <StepHeader num="02" title="Your medications" hint="Medications can interact with supplements. Don't forget birth control, thyroid medication and acid reducers." />
        <View style={{ marginTop: space.m, alignItems: "flex-start" }}>
          <Button kind="ghost" title="+ Add a medication" onPress={() => setMedsOpen(true)} />
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.m }}>
          {state.drugs.map((d) => <Chip key={d} label={medLabel(d)} selected onRemove={() => setState({ ...state, drugs: state.drugs.filter((x) => x !== d) })} />)}
          {state.otherMed && <Chip label="Other medication (can't be checked)" selected onRemove={() => setState({ ...state, otherMed: false })} />}
        </View>
        <ToggleRow label="I don't take any medications" value={state.noMeds} disabled={state.drugs.length > 0 || state.otherMed}
          onChange={(v) => setState({ ...state, noMeds: v })} />
        <PickerSheet visible={medsOpen} title="Add a medication" onClose={() => setMedsOpen(false)}
          options={kb.picklist.map((m) => ({ value: m.drug_class ?? "__other", label: m.label }))}
          onSelect={(v) => {
            if (v === "__other") setState({ ...state, otherMed: true, noMeds: false });
            else if (!state.drugs.includes(v)) { tap(); setState({ ...state, drugs: [...state.drugs, v], noMeds: false }); }
          }} />

        <StepHeader num="03" title="About you" hint="Optional. Age and sex make upper limits more precise." />
        <View style={{ flexDirection: "row", gap: space.m, alignItems: "center", marginTop: space.m, flexWrap: "wrap" }}>
          <Field value={state.profile.age != null ? String(state.profile.age) : ""} placeholder="Age" keyboardType="number-pad" width={80} accessibilityLabel="Age"
            onChangeText={(t) => { const v = parseInt(t, 10); setState({ ...state, profile: { ...state.profile, age: Number.isFinite(v) ? v : undefined } }); }} />
          {(["female", "male"] as const).map((s) => (
            <Chip key={s} label={s === "female" ? "Female" : "Male"} selected={state.profile.sex === s}
              onPress={() => setState({ ...state, profile: { ...state.profile, sex: state.profile.sex === s ? undefined : s } })} />
          ))}
        </View>
        <View style={{ marginTop: space.s }}>
          <ToggleRow label="Pregnant or breastfeeding" value={!!scr.pregnant_or_breastfeeding} onChange={(v) => setScr("pregnant_or_breastfeeding", v)} />
          <ToggleRow label="Under 18" value={!!scr.under_18} onChange={(v) => setScr("under_18", v)} />
          <ToggleRow label="Kidney disease" value={!!scr.kidney_disease} onChange={(v) => setScr("kidney_disease", v)} />
          <ToggleRow label="Liver disease" value={!!scr.liver_disease} onChange={(v) => setScr("liver_disease", v)} />
        </View>

        {state.products.length > 0 && (
          <Pressable style={{ marginTop: space.xl }} accessibilityRole="button" hitSlop={8}
            onPress={() => Alert.alert("Clear your stack?", "This removes everything you've entered on this phone.", [
              { text: "Cancel", style: "cancel" }, { text: "Clear", style: "destructive", onPress: reset },
            ])}>
            <T v="muted" style={{ color: c.risk }}>Clear my stack</T>
          </Pressable>
        )}
      </ScrollView>

      <View style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: space.l, paddingBottom: insets.bottom + space.m, backgroundColor: c.bg, borderTopWidth: 1, borderTopColor: c.line }}>
        <Button title="Check my stack" disabled={!gate.ok} onPress={() => router.push("/results/mine")}
          accessibilityHint={gate.ok ? undefined : gate.reason} />
        {!gate.ok && <T v="label" style={{ textAlign: "center", marginTop: space.s }}>{gate.reason}</T>}
      </View>
    </View>
  );
}
