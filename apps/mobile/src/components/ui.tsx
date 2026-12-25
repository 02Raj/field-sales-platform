import { ReactNode } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius, space } from "@beatline/ui";

export function Screen({
  children,
  scroll = true,
  footer,
}: {
  children: ReactNode;
  scroll?: boolean;
  footer?: ReactNode;
}) {
  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.content]}>{children}</View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={["bottom"]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {body}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Brand() {
  return (
    <View style={styles.brandRow}>
      <Image source={require("../../assets/icon.png")} style={styles.brandIcon} accessibilityLabel="Beatline" />
      <Text style={styles.brand}>BEATLINE</Text>
    </View>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Lede({ children }: { children: ReactNode }) {
  return <Text style={styles.lede}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Field(props: TextInputProps & { label: string; hint?: string }) {
  const { label, hint, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <Label>{label}</Label>
      <TextInput placeholderTextColor={colors.ink3} {...rest} style={[styles.input, rest.style]} />
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = "primary",
  disabled,
  busy,
}: {
  label: string;
  onPress: () => void;
  kind?: "primary" | "secondary" | "danger";
  disabled?: boolean;
  busy?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={[
        styles.btn,
        kind === "secondary" && styles.btnSecondary,
        kind === "danger" && styles.btnDanger,
        (disabled || busy) && { opacity: 0.5 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={kind === "secondary" ? colors.ink : "#fff"} />
      ) : (
        <Text style={[styles.btnText, kind === "secondary" && { color: colors.ink }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Pill({
  label,
  tone = "mute",
}: {
  label: string;
  tone?: "ok" | "warn" | "bad" | "info" | "mute" | "brand";
}) {
  const map = {
    ok: { fg: "#2e7a4c", bg: "#e2f0e7" },
    warn: { fg: "#a8690f", bg: "#f7ebd6" },
    bad: { fg: "#b3261e", bg: "#f6e1df" },
    info: { fg: "#2f5d9e", bg: "#e1e9f4" },
    mute: { fg: "#6b6f6c", bg: "#ecebe7" },
    brand: { fg: colors.brand, bg: colors.brandTint },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: map.bg }]}>
      <Text style={[styles.pillText, { color: map.fg }]}>{label}</Text>
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <Text style={styles.error}>{children}</Text>;
}

export function Notice({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{children}</Text>
    </View>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.lede}>{body}</Text>
    </Card>
  );
}

export function StatStrip({
  items,
}: {
  items: { label: string; value: string | number }[];
}) {
  return (
    <View style={styles.strip}>
      {items.map((item) => (
        <View key={item.label} style={styles.stripItem}>
          <Text style={styles.stripValue}>{item.value}</Text>
          <Text style={styles.stripLabel}>{item.label}</Text>
        </View>
      ))}
    </View>
  );
}

export function Row({
  title,
  subtitle,
  right,
  onPress,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  const inner = (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
  if (!onPress) return inner;
  return <Pressable onPress={onPress}>{inner}</Pressable>;
}

export function Choice({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.choice, selected && styles.choiceOn]}>
      <Text style={[styles.choiceText, selected && styles.choiceTextOn]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow({ children }: { children: ReactNode }) {
  return <View style={styles.chips}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  flex: { flex: 1 },
  content: { padding: space[4], gap: space[3], paddingBottom: 32 },
  footer: {
    padding: space[4],
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
    gap: space[2],
  },
  brandRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandIcon: { width: 28, height: 28, borderRadius: radius },
  brand: { color: colors.brand, fontWeight: "700", letterSpacing: 1.2, fontSize: 13 },
  title: { color: colors.ink, fontSize: 24, fontWeight: "600" },
  lede: { color: colors.ink2, fontSize: 15, lineHeight: 22 },
  hint: { color: colors.ink3, fontSize: 12 },
  label: { color: colors.ink3, fontSize: 12, fontWeight: "600", letterSpacing: 0.6, textTransform: "uppercase" },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderWidth: 1,
    borderRadius: radius,
    padding: space[4],
    gap: space[2],
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.lineStrong,
    borderWidth: 1,
    borderRadius: radius,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 16,
    minHeight: 48,
  },
  btn: {
    backgroundColor: colors.brand,
    borderRadius: radius,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  btnSecondary: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.lineStrong },
  btnDanger: { backgroundColor: "#b3261e" },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  pill: { alignSelf: "flex-start", borderRadius: radius, paddingHorizontal: 8, paddingVertical: 4 },
  pillText: { fontSize: 12, fontWeight: "600" },
  error: { color: "#b3261e", fontSize: 14 },
  notice: { backgroundColor: colors.brandTint, borderRadius: radius, padding: space[3], borderWidth: 1, borderColor: colors.line },
  noticeText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  emptyTitle: { color: colors.ink, fontSize: 16, fontWeight: "600" },
  strip: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
  },
  stripItem: { flex: 1, paddingVertical: 12, alignItems: "center", gap: 2 },
  stripValue: { color: colors.ink, fontSize: 20, fontWeight: "600" },
  stripLabel: { color: colors.ink3, fontSize: 11, fontWeight: "600", letterSpacing: 0.4, textTransform: "uppercase" },
  row: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius,
    padding: space[4],
    flexDirection: "row",
    alignItems: "center",
    gap: space[3],
    minHeight: 64,
  },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { color: colors.ink, fontSize: 16, fontWeight: "600" },
  rowSub: { color: colors.ink2, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: {
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
    borderRadius: radius,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
  },
  choiceOn: { backgroundColor: colors.brandTint, borderColor: colors.brand },
  choiceText: { color: colors.ink, fontSize: 14, fontWeight: "600" },
  choiceTextOn: { color: colors.brand },
});
