import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Action } from "../components/Action";
import { PawTrail } from "../components/PawTrail";
import { styles } from "../styles";
import { theme } from "../theme";
import type { Screen } from "../types";

type Props = {
  setScreen: (screen: Screen) => void;
  choose: (source: "camera" | "library") => void;
};

export function HomeScreen({ setScreen, choose }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <View style={styles.homeTop}>
        <View style={styles.brand}><Ionicons name="paw" size={24} color={theme.accent} /><Text style={styles.brandText}>DetectoDog</Text></View>
        <View style={styles.homeActions}>
          <Pressable accessibilityLabel="Browse breeds" onPress={() => setScreen("breeds")} style={styles.iconButton}><Ionicons name="search-outline" size={23} color={theme.text} /></Pressable>
          <Pressable accessibilityLabel="Previous results" onPress={() => setScreen("history")} style={styles.iconButton}><Ionicons name="time-outline" size={23} color={theme.text} /></Pressable>
        </View>
      </View>
      <View style={styles.hero}>
        <Ionicons name="paw" size={74} color="rgba(201,182,247,.34)" />
        <View style={styles.heroBadge}><Ionicons name="paw" size={15} color={theme.accent} /><Text style={styles.badge}>120 breeds recognised</Text></View>
      </View>
      <Text style={styles.title}>What breed is that dog?</Text>
      <Text style={styles.subtitle}>Take a photo or choose one from your library to discover the most likely breed.</Text>
      <View style={styles.actionRow}>
        <Action icon="camera-outline" label="Take a photo" onPress={() => choose("camera")} />
        <Action icon="images-outline" label="Choose from library" onPress={() => choose("library")} />
      </View>
      <View style={styles.homeNote}><Ionicons name="information-circle-outline" size={17} color={theme.accent} /><Text style={styles.noteText}>Results are visual estimates from a photo, not a genetic test.</Text></View>
      <PawTrail />
    </ScrollView>
  );
}
