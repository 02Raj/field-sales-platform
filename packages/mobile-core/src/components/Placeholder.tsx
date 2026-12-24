import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, label, radius, space } from "../theme";

/** Placeholder body for screens that are not built yet. */
export function Placeholder({ title, story, note }: { title: string; story: string; note?: string }) {
  return (
    <View style={styles.screen}>
      <View style={styles.panel}>
        <Text style={styles.label}>Placeholder</Text>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        <Text style={styles.story}>Coming in story {story}</Text>
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper, padding: space[4] },
  panel: { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1, borderRadius: radius, padding: space[4], gap: space[2] },
  label: { ...label, color: colors.ink3 },
  title: { fontFamily: fonts.semibold, fontSize: 20, color: colors.ink },
  story: { fontFamily: fonts.regular, fontSize: 14, color: colors.ink2 },
  note: { fontFamily: fonts.regular, fontSize: 14, color: colors.ink3 },
});
