import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Image, Text, View } from "react-native";

import { ScanLine } from "../components/ScanLine";
import { styles } from "../styles";
import { theme } from "../theme";

type Props = {
  imageUri?: string;
};

export function AnalysingScreen({ imageUri }: Props) {
  return (
    <View style={[styles.page, styles.analysisPage]}>
      <View style={styles.analysisFrame}>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.analysisImage} />}
        <ScanLine />
        <View style={styles.scanBorder} />
      </View>
      <ActivityIndicator size="large" color={theme.accent} />
      <View style={styles.analysisCopy}><Text style={[styles.title, styles.centerText]}>Sniffing out a match…</Text><Text style={[styles.subtitle, styles.centerText]}>Comparing this photo with 120 dog breeds.</Text></View>
      <View style={styles.note}><Ionicons name="hourglass-outline" size={18} color={theme.accent} /><Text style={styles.noteText}>A slower connection can take a little longer. Keep this screen open while we compare the photo.</Text></View>
    </View>
  );
}
