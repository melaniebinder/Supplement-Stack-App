import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Alert, ScrollView, View } from "react-native";
import { check, kb, n, toStackInput, type Flag, type SwapOut } from "../../kb";
import { useStack } from "../../stack";
import { buildSummary } from "../../../../src/engine/summary";
import { reminderStatus, remindersSupported, turnOffReminders, turnOnReminders } from "../../native/reminders";
import { shareSummaryPdf, shareSummaryText } from "../../native/share";
import { success, warn } from "../../native/haptics";
import { Button, CLAIM_GRADE, Card, Disclaimer, Evidence, INTERACTION_GRADE, Pill, Section, Stat, T } from "../../ui/components";
import { space, useTheme } from "../../ui/theme";

const SEV = { major: "MAJOR", moderate: "MODERATE", minor: "MINOR", info: "NOTE" } as const;

function FlagCard({ f }: { f: Flag }) {
  const tone = f.severity === "major" ? "risk" : f.severity === "moderate" ? "caution" : "neutral";
  return (
    <Card>
      <View style={{ flexDirection: "row", gap: space.s }}>
        <Pill tone={tone}>{SEV[f.severity]}</Pill>
        <Pill>{INTERACTION_GRADE[f.evidence_grade]} · {f.evidence_grade}</Pill>
      </View>
      <T v="h3" style={{ marginTop: space.s }}>{f.title}</T>
      <T v="body" style={{ marginTop: space.xs }}>{f.mechanism}</T>
      <T v="body" style={{ marginTop: space.xs, fontFamily: "Inter_500Medium" }}>→ {f.recommendation}</T>
      <Evidence record={f.record} />
    </Card>
  );
}

function SwapCard({ s }: { s: SwapOut }) {
  const { c } = useTheme();
  if (s.kind === "route") return (
    <Card><Pill tone="caution">CHECK</Pill><T v="h3" style={{ marginTop: space.s }}>{s.product}: do you need it?</T><T v="body">{s.message}</T></Card>
  );
  if (s.kind === "food") return (
    <Card>
      <Pill>FOOD</Pill>
      <T v="h3" style={{ marginTop: space.s }}>{s.product}: food can cover this</T>
      {s.need != null && <T v="body">Your daily need is about {n(s.need)} {s.unit}.{s.note ? ` ${s.note}` : ""}</T>}
      {s.need == null && s.note && <T v="body">{s.note}</T>}
      {s.foods.slice(0, 4).map((f) => (
        <View key={f.food} style={{ flexDirection: "row", justifyContent: "space-between", gap: space.m, borderBottomWidth: 1, borderBottomColor: c.line, paddingVertical: space.s }}>
          <T v="muted" style={{ flexShrink: 1, color: c.ink }}>{f.food}, {f.serving}</T>
          <T v="muted">{n(f.amount)} {f.unit}</T>
        </View>
      ))}
      <T v="label" style={{ marginTop: space.s }}>Food amounts are approximate and not yet verified.</T>
    </Card>
  );
  return (
    <Card>
      <Pill>HABIT</Pill>
      <T v="h3" style={{ marginTop: space.s }}>{s.product} for {s.goalName.toLowerCase()}</T>
      <T v="body">
        {s.supplementGrade ? `The evidence for this supplement is ${CLAIM_GRADE[s.supplementGrade].toLowerCase()}.` : "Studies haven't shown a clear benefit of this supplement for this goal."} These address the same goal, with stronger evidence:
      </T>
      {s.habits.map((h) => (
        <View key={h.id} style={{ flexDirection: "row", gap: space.m, marginTop: space.m }}>
          <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: c.positive, alignItems: "center", justifyContent: "center" }}>
            <T v="label" style={{ color: c.positive }}>{h.evidence_grade}</T>
          </View>
          <View style={{ flex: 1 }}>
            <T v="body">{h.text}</T>
            <Evidence record={h.id} label={CLAIM_GRADE[h.evidence_grade]} />
          </View>
        </View>
      ))}
    </Card>
  );
}

export default function Results() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { c } = useTheme();
  const { state } = useStack();
  const mine = id === "mine";
  // Memoized so the engine (and the reminder lookup) only re-run when the stack actually changes.
  const example = useMemo(
    () => (mine ? { persona: "Your stack", products: state.products, drug_classes: state.drugs, profile: state.profile } : kb.examples.find((e) => e.id === id)),
    [mine, id, state],
  );
  const r = useMemo(
    () => (example ? check(kb, mine ? toStackInput(state) : { products: example.products, drug_classes: example.drug_classes, profile: example.profile }) : null),
    [example, mine, state],
  );
  const input = example ? (mine ? toStackInput(state) : { products: example.products, drug_classes: example.drug_classes, profile: example.profile }) : null;

  // Haptic on arrival: a warning if there is something to discuss with a pharmacist.
  const buzzed = useRef(false);
  useEffect(() => {
    if (!r || buzzed.current) return;
    buzzed.current = true;
    if (r.pharmacist.length) warn(); else success();
  }, [r]);

  // Reminders are offered for your own stack only.
  const [reminders, setReminders] = useState<"off" | "on" | "outdated">("off");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (mine && r && remindersSupported) reminderStatus(r.schedule).then(setReminders); }, [mine, r]);
  const toggleReminders = async () => {
    if (!r) return;
    setBusy(true);
    try {
      if (reminders === "on") { await turnOffReminders(); setReminders("off"); return; }
      const res = await turnOnReminders(r.schedule);
      if (res.ok) { setReminders("on"); success(); }
      else Alert.alert("Reminders not set", res.reason);
    } finally { setBusy(false); }
  };
  const share = async (kind: "pdf" | "text") => {
    if (!r || !input) return;
    const s = buildSummary(kb, input, r);
    try { await (kind === "pdf" ? shareSummaryPdf(s) : shareSummaryText(s)); }
    catch { Alert.alert("Couldn't share", "Please try again."); }
  };

  if (!example || !r) return <T v="body" style={{ padding: space.xl }}>Example not found.</T>;

  const [name] = example.persona.split(",");
  const swaps = r.swaps.filter((s) => s.kind !== "route");
  const routes = r.swaps.filter((s) => s.kind === "route");
  let num = 0;
  return (
    <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: space.xl, paddingBottom: space.xxl * 2 }}>
      <Stack.Screen options={{ title: mine ? "Your results" : `${name}'s results` }} />
      <T v="eyebrow">{example.persona.replace(/"/g, "")}</T>
      <T v="muted" style={{ marginTop: space.xs }}>
        {example.products.map((p) => p.name).join(" · ")}
        {example.drug_classes.length ? `\nMedications: ${example.drug_classes.map((d) => kb.drug_classes.find((x) => x.id === d)?.name ?? d).join(", ")}` : ""}
      </T>

      {r.notices.map((t) => <Card key={t}><T v="body">{t}</T></Card>)}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.s, marginTop: space.l }}>
        <Stat label="Discuss with a pharmacist" value={r.pharmacist.length} tone={r.pharmacist.length ? "risk" : "neutral"} />
        <Stat label="Above the upper limit" value={r.ul.length} tone={r.ul.length ? "caution" : "neutral"} />
        <Stat label="You may not need" value={swaps.length} tone={swaps.length ? "positive" : "neutral"} />
        <Stat label={r.savings != null ? "Est. monthly savings" : "Interactions found"} value={r.savings != null ? `$${n(r.savings)}` : r.pharmacist.length + r.timing.length + r.other.length} />
      </View>

      <View style={{ marginTop: space.l, gap: space.s }}>
        <Button title="Share with my pharmacist (PDF)" onPress={() => share("pdf")} accessibilityHint="Creates a one-page summary and opens the share sheet" />
        <Button kind="ghost" title="Share as text" onPress={() => share("text")} />
      </View>

      {r.pharmacist.length > 0 && (
        <Section num={++num} title="Talk to a pharmacist first" count={r.pharmacist.length} tone="risk">
          {r.pharmacist.map((f) => <FlagCard key={f.id} f={f} />)}
        </Section>
      )}

      <Section num={++num} title="Your daily schedule">
        {r.schedule.entries.map((e) => (
          <View key={e.slot} style={{ flexDirection: "row", gap: space.l, paddingVertical: space.m, borderBottomWidth: 1, borderBottomColor: c.line }}>
            <View style={{ width: 84 }}>
              <T v="h2" style={{ fontSize: 20 }}>{e.time}</T>
              <T v="label">{e.label}</T>
            </View>
            <View style={{ flex: 1, gap: space.s }}>
              {e.items.map((it) => (
                <View key={it.name}>
                  <T v="h3">{it.name}{it.kind === "drug" ? "  ·  medication" : ""}</T>
                  {[...new Set(it.reasons)].map((x) => <T key={x} v="muted">– {x}</T>)}
                </View>
              ))}
            </View>
          </View>
        ))}
        {r.schedule.excluded.map((x) => <Card key={x.name}><T v="body">{x.reason}</T></Card>)}
        {r.schedule.notes.map((x) => <T key={x} v="muted" style={{ marginTop: space.s }}>• {x}</T>)}
        {mine && r.schedule.entries.length > 0 && (
          <Card>
            <T v="h3">{reminders === "on" ? "Daily reminders are on" : reminders === "outdated" ? "Your schedule changed" : "Get a reminder at each time"}</T>
            <T v="muted" style={{ marginTop: space.xs, marginBottom: space.m }}>
              {!remindersSupported ? "Reminders work in the iPhone app."
                : reminders === "on" ? `${r.schedule.entries.length} reminders a day, on this phone only.`
                : reminders === "outdated" ? "Update your reminders to match your new schedule."
                : "One notification per time of day, with the reason. Nothing leaves your phone."}
            </T>
            <Button kind={reminders === "on" ? "ghost" : "primary"} disabled={busy || !remindersSupported} onPress={toggleReminders}
              title={reminders === "on" ? "Turn off reminders" : reminders === "outdated" ? "Update reminders" : "Remind me daily"} />
          </Card>
        )}
        {r.timing.map((f) => <FlagCard key={f.id} f={f} />)}
      </Section>

      {r.ul.length > 0 && (
        <Section num={++num} title="You may be getting too much" count={r.ul.length}>
          {r.ul.map((u) => (
            <Card key={u.ingredient}>
              <T v="h3">{u.name}</T>
              <T v="body"><T v="body" style={{ color: c.caution, fontFamily: "Inter_600SemiBold" }}>{n(u.total)} {u.unit}</T> a day, above the limit of {n(u.ul)} {u.unit}{u.scope === "supplements_only" ? " from supplements" : ""}.</T>
              <T v="muted">From: {u.products.join(", ")}</T>
            </Card>
          ))}
        </Section>
      )}

      {swaps.length > 0 && (
        <Section num={++num} title="You probably don't need this" count={swaps.length}>
          {swaps.map((s, i) => <SwapCard key={i} s={s} />)}
        </Section>
      )}

      {routes.length > 0 && (
        <Section num={++num} title="Check with a clinician" count={routes.length}>
          {routes.map((s, i) => <SwapCard key={i} s={s} />)}
        </Section>
      )}

      {r.other.length > 0 && (
        <Section num={++num} title="Worth knowing" count={r.other.length}>
          {r.other.map((f) => <FlagCard key={f.id} f={f} />)}
        </Section>
      )}

      {r.checked.length > 0 && (
        <Section num={++num} title="Checked, no issues">
          <T v="body" style={{ marginTop: space.m }}>{r.checked.join(" · ")}</T>
        </Section>
      )}
      <Disclaimer />
    </ScrollView>
  );
}
