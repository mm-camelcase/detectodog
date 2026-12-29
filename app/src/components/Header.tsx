import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { styles } from "../styles";
import { theme } from "../theme";

export function Header({ title, onBack, right }: { title: string; onBack?: () => void; right?: React.ReactNode }) {
  return (
    <View style={styles.header}>
      {onBack ? <Pressable onPress={onBack} style={styles.iconButton}><Ionicons name="arrow-back" size={22} color={theme.text} /></Pressable> : <View style={styles.iconSpacer} />}
      <Text style={styles.headerTitle}>{title}</Text>
      {right ?? <View style={styles.iconSpacer} />}
    </View>
  );
}
