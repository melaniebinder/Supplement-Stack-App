import { useState, type ReactNode } from "react";
import { Linking, Modal, Pressable, ScrollView, Switch, Text as RNText, TextInput, View, type TextInputProps, type TextProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLAIM_GRADE, INTERACTION_GRADE, kb } from "../kb";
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
export { CLAIM_GRADE, INTERACTION_GRADE };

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

// ---------- form controls ----------
export function Button({ title, onPress, disabled, kind = "primary", accessibilityHint }: { title: string; onPress: () => void; disabled?: boolean; kind?: "primary" | "ghost"; accessibilityHint?: string }) {
  const { c } = useTheme();
  const primary = kind === "primary";
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }} accessibilityHint={accessibilityHint}
      style={({ pressed }) => ({
        backgroundColor: primary ? c.accent : "transparent", borderColor: primary ? c.accent : c.line, borderWidth: 1,
        borderRadius: 999, paddingVertical: 14, paddingHorizontal: 22, alignItems: "center", opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
      })}>
      <T v="h3" style={{ color: primary ? c.accentInk : c.ink }}>{title}</T>
    </Pressable>
  );
}

export function Chip({ label, onPress, onRemove, selected }: { label: string; onPress?: () => void; onRemove?: () => void; selected?: boolean }) {
  const { c } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : "text"}
      style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 999, borderWidth: 1, maxWidth: "100%",
        borderColor: selected ? "transparent" : c.line, backgroundColor: selected ? c.sunken : "transparent",
        paddingVertical: 7, paddingHorizontal: 12, opacity: pressed ? 0.7 : 1 })}>
      <T v="muted" style={{ color: c.ink, flexShrink: 1 }}>{label}</T>
      {onRemove && (
        <Pressable onPress={onRemove} hitSlop={10} accessibilityRole="button" accessibilityLabel={`Remove ${label}`}>
          <T v="muted">✕</T>
        </Pressable>
      )}
    </Pressable>
  );
}

export function Field(props: TextInputProps & { width?: number }) {
  const { c } = useTheme();
  const { width, style, ...rest } = props;
  return (
    <TextInput placeholderTextColor={c.muted} {...rest}
      style={[{ fontFamily: fonts.sans, fontSize: 16, color: c.ink, backgroundColor: c.surface, borderColor: c.line, borderWidth: 1,
        borderRadius: 10, paddingVertical: 11, paddingHorizontal: 12, width }, style]} />
  );
}

export function ToggleRow({ label, value, onChange, disabled }: { label: string; value: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: space.s, opacity: disabled ? 0.45 : 1 }}>
      <T v="body" style={{ flex: 1 }}>{label}</T>
      <Switch value={value} onValueChange={onChange} disabled={disabled} accessibilityLabel={label}
        trackColor={{ true: c.accent, false: c.line }} thumbColor={c.surface} ios_backgroundColor={c.line} />
    </View>
  );
}

/** A simple bottom sheet with a list of options (used for "Why?" and medications). */
export function PickerSheet<T extends string>({ visible, title, options, selected, onSelect, onClose }: {
  visible: boolean; title: string; options: { value: T; label: string }[]; selected?: T; onSelect: (v: T) => void; onClose: () => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)" }} onPress={onClose} accessibilityLabel="Close" />
      <View style={{ backgroundColor: c.bg, borderTopLeftRadius: 18, borderTopRightRadius: 18, maxHeight: "75%", paddingBottom: insets.bottom + space.m }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: space.l, borderBottomWidth: 1, borderBottomColor: c.line }}>
          <T v="h3">{title}</T>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button"><T v="muted" style={{ color: c.accent }}>Done</T></Pressable>
        </View>
        <ScrollView>
          {options.map((o) => (
            <Pressable key={o.value || "none"} onPress={() => { onSelect(o.value); onClose(); }} accessibilityRole="button" accessibilityState={{ selected: selected === o.value }}
              style={({ pressed }) => ({ paddingVertical: 14, paddingHorizontal: space.l, borderBottomWidth: 1, borderBottomColor: c.line,
                flexDirection: "row", justifyContent: "space-between", backgroundColor: pressed ? c.sunken : "transparent" })}>
              <T v="body" style={{ flex: 1 }}>{o.label}</T>
              {selected === o.value && <T v="body" style={{ color: c.accent }}>✓</T>}
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}
