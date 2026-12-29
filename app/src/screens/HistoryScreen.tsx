import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, ScrollView, Text, View } from "react-native";

import { Header } from "../components/Header";
import { PawTrail } from "../components/PawTrail";
import { percent } from "../format";
import { styles } from "../styles";
import { theme } from "../theme";
import type { SavedResult, Screen } from "../types";

type Props = {
  history: SavedResult[];
  setScreen: (screen: Screen) => void;
  openSaved: (item: SavedResult) => void;
};

export function HistoryScreen({ history, setScreen, openSaved }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title="Previous results" onBack={() => setScreen("home")} />
      {history.length === 0 ? <View style={styles.center}><Ionicons name="paw-outline" size={62} color={theme.accent} /><Text style={styles.sectionTitle}>No saved dogs yet</Text><Text style={styles.subtitle}>Results you bookmark will appear here.</Text></View> : history.map(item => (
        <Pressable key={item.id} onPress={() => openSaved(item)} style={styles.historyItem}>
          <Image source={{ uri: item.imageUri }} style={styles.historyImage} />
          <View style={styles.grow}><Text style={styles.matchName}>{item.matches[0]?.breed}</Text><Text style={styles.noteText}>{item.matches[0] ? percent(item.matches[0].confidence) : ""} match</Text></View>
          <Ionicons name="chevron-forward" size={20} color={theme.muted} />
        </Pressable>
      ))}
      <PawTrail />
    </ScrollView>
  );
}
