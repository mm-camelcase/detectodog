import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";

import { Action } from "../components/Action";
import { styles } from "../styles";
import { theme } from "../theme";
import type { Screen } from "../types";

type Props = {
  error: string;
  setScreen: (screen: Screen) => void;
  analyse: () => void;
};

export function ErrorScreen({ error, setScreen, analyse }: Props) {
  return (
    <View style={[styles.page, styles.center]}>
      <Ionicons name="warning-outline" size={68} color={theme.danger} />
      <Text style={styles.title}>We couldn’t finish the match</Text>
      <Text style={styles.subtitle}>{error}</Text>
      <Action icon="refresh-outline" label="Try again" onPress={analyse} />
      <Pressable onPress={() => setScreen("home")}><Text style={styles.shareText}>Back to home</Text></Pressable>
    </View>
  );
}
