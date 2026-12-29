import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";

import { Action } from "../components/Action";
import { styles } from "../styles";
import { theme } from "../theme";

type Props = {
  choose: (source: "camera" | "library") => void;
};

export function NotDogScreen({ choose }: Props) {
  return (
    <View style={[styles.page, styles.center]}>
      <View style={styles.noDogIcon}><Ionicons name="search-outline" size={48} color={theme.text} /></View>
      <View style={styles.analysisCopy}>
        <Text style={[styles.title, styles.centerText]}>All 120 breeds said no</Text>
        <Text style={[styles.subtitle, styles.centerText]}>We couldn’t identify a dog in this photo. Try a clearer photo with one dog visible and good lighting.</Text>
      </View>
      <View style={[styles.actionRow, styles.fullWidth]}>
        <Action icon="camera-outline" label="Retake photo" onPress={() => choose("camera")} />
        <Action icon="images-outline" label="Choose another photo" onPress={() => choose("library")} />
      </View>
    </View>
  );
}
