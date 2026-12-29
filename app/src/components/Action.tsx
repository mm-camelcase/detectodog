import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text } from "react-native";

import { styles } from "../styles";
import { theme } from "../theme";

export function Action({ icon, label, onPress, compact = false }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; compact?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, compact && styles.actionCompact, pressed && styles.pressed]}>
      <Ionicons name={icon} color={theme.text} size={compact ? 21 : 28} />
      <Text style={[styles.actionText, compact && styles.actionTextCompact]}>{label}</Text>
    </Pressable>
  );
}
