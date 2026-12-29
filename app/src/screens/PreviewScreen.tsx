import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, ScrollView, Text, View } from "react-native";

import { Action } from "../components/Action";
import { Header } from "../components/Header";
import { PawTrail } from "../components/PawTrail";
import { styles } from "../styles";
import { theme } from "../theme";
import type { Screen } from "../types";

type Props = {
  imageUri: string;
  setScreen: (screen: Screen) => void;
  choose: (source: "camera" | "library") => void;
  analyse: () => void;
};

export function PreviewScreen({ imageUri, setScreen, choose, analyse }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title="Your photo" onBack={() => setScreen("home")} right={<Pressable onPress={() => setScreen("home")} style={styles.textButton}><Text style={styles.textButtonLabel}>Cancel</Text></Pressable>} />
      <Image source={{ uri: imageUri }} style={styles.previewImage} />
      <View style={styles.actionRow}>
        <Action compact icon="camera-reverse-outline" label="Retake" onPress={() => choose("camera")} />
        <Action compact icon="swap-horizontal-outline" label="Replace" onPress={() => choose("library")} />
      </View>
      <View style={styles.note}><Ionicons name="bulb-outline" size={18} color={theme.accent} /><Text style={styles.noteText}>For the best result, use a clear photo showing the dog’s face and body.</Text></View>
      <Action icon="search-outline" label="Identify this dog" onPress={analyse} />
      <PawTrail />
    </ScrollView>
  );
}
