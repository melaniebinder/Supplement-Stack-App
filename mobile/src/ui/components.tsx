import { useState, type ReactNode } from "react";
import { Linking, Pressable, Text as RNText, View, type TextProps } from "react-native";
import { kb, type Grade } from "../kb";
import { fonts, radius, space, useTheme } from "./theme";

// ---------- text ----------
type Variant = "title" | "h2" | "h3" | "body" | "muted" | "label" | "num" | "eyebrow";
export function T({ v = "body", style, ...rest }: TextProps & { v?: Variant }) {
  const { c } = useTheme();
  const base = {
    title: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 40, color: c.ink, letterSpacing: -0.4 },
    h2: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 30, color: c.ink },
    h3: { fontFamily: fonts.sansBold, fontSize: 16, lineHeight: 22, color: c.ink },
    body: { fontFamily: fonts.sans, fontSize: 16, lineHeight: 24, color: c.ink },
    muted: { fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: c.muted },
    label: { fontFamily: fonts.sansMedium, fontSize: 12, lineHeight: 16, color: c.muted },
    num: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 38, color: c.ink },
    eyebrow: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 22, color: c.accent },
  }[v];
  return <RNText {...rest} style={[base, style]} />;
}

// ---------- layout ----------
export function Card({ children, onPress, accessibilityLabel }: { children: ReactNode; onPress?: () => void; accessibilityLabel?: string }) {
  const { c } = useTheme();
  const style = { backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: radius, padding: space.l, marginTop: space.m };
  if (!onPress) return <View style={style}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [style, pressed && { opacity: 0.7 }]}>
      {children}
    </Pressable>
  );
}

export function Section({ num, title, count, tone = "neutral", children }: { num: number; title: string; count?: number; tone?: "risk" | "neutral"; children: ReactNode }) {
  const { c } = useTheme();
  return (
    <View style={{ marginTop: space.xxl }}>
      <View style={{ flexDirection: "row", alignItems: "baseline", gap: space.s, paddingBottom: space.s, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <T v="label">{String(num).padStart(2, "0")}</T>
        <T v="h2" style={{ flexShrink: 1 }}>{title}</T>
        {count != null && <T v="label" style={{ color: tone === "risk" ? c.risk : c.muted }}>{count}</T>}
      </View>
      {children}
    </View>
  );
}

export function Stat({ label, value, tone = "neutral" }: { label: string; value: string | number; tone?: "risk" | "caution" | "positive" | "neutral" }) {
  const { c } = useTheme();
  const color = { risk: c.risk, caution: c.caution, positive: c.positive, neutral: c.ink }[tone];
  return (
    <View style={{ flexBasis: "47%", flexGrow: 1, backgroundColor: c.surface, borderColor: c.line, borderWidth: 1, borderRadius: radius, padding: space.m }}>
      <T v="label">{label}</T>
      <T v="num" style={{ color, marginTop: space.xs }}>{value}</T>
    </View>
  );
}

export function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "risk" | "caution" | "neutral" }) {
  const { c } = useTheme();
  const color = { risk: c.risk, caution: c.caution, neutral: c.muted }[tone];
  return <T v="label" style={{ color, fontFamily: fonts.sansBold }}>{children}</T>;
}

// ---------- evidence ----------
export const CLAIM_GRADE: Record<Grade, string> = { A: "Strong evidence", B: "Moderate evidence", C: "Limited evidence", D: "Very limited evidence" };
export const INTERACTION_GRADE: Record<Grade, string> = { A: "Probable", B: "Probable", C: "Possible", D: "Theoretical" };

/** The verified quotes behind a record, collapsed by default. Same data as the web app's evidence panel. */
export function Evidence({ record, label }: { record: string; label?: string }) {
  const { c } = useTheme();
  const [open, setOpen] = useState(false);
  const excerpts = kb.evidence[record] ?? [];
  if (!excerpts.length) return <T v="label" style={{ marginTop: space.s }}>Source not yet verified</T>;
  const sources = [...new Set(excerpts.map((e) => e.source))];
  return (
    <View style={{ marginTop: space.s }}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} hitSlop={8}>
        <T v="muted" style={{ color: c.accent, textDecorationLine: "underline" }}>
          {label ? `${label} · ` : ""}{sources.length} verified source{sources.length > 1 ? "s" : ""} {open ? "▴" : "▾"}
        </T>
      </Pressable>
      {open && sources.map((sid) => {
        const s = kb.sources[sid];
        return (
          <View key={sid} style={{ borderLeftWidth: 2, borderLeftColor: c.line, paddingLeft: space.m, marginTop: space.m }}>
            {excerpts.filter((e) => e.source === sid).map((e, i) => (
              <T key={i} v="body" style={{ fontSize: 14, lineHeight: 21, marginBottom: space.xs }}>
                “{e.quote}” <T v="label">{e.locator}</T>
              </T>
            ))}
            <Pressable onPress={() => s?.url && Linking.openURL(s.url)} disabled={!s?.url} accessibilityRole="link">
              <T v="label" style={{ color: s?.url ? c.accent : c.muted }}>
                {s?.title}{s?.citation ? ` · ${s.citation}` : ""}{s?.retrieved_at ? ` · checked ${s.retrieved_at}` : ""}
              </T>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

export function Disclaimer() {
  return <T v="muted" style={{ marginTop: space.xxl }}>Prototype with draft data. Not medical advice. Don't start, stop, or change a medication or supplement without talking to a clinician.</T>;
}
