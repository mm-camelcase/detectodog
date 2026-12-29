import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, ScrollView, Share, Text, View } from "react-native";

import type { SupportedBreed } from "../breeds";
import { Action } from "../components/Action";
import { Header } from "../components/Header";
import { PawTrail } from "../components/PawTrail";
import { percent } from "../format";
import { styles } from "../styles";
import { theme } from "../theme";
import type { Match, Prediction, Screen } from "../types";

type Props = {
  prediction: Prediction;
  top: Match;
  imageUri?: string;
  setScreen: (screen: Screen) => void;
  saveResult: () => void;
  openBreedProfile: (breed: SupportedBreed, returnTo: "breeds" | "results") => void;
};

export function ResultsScreen({ prediction, top, imageUri, setScreen, saveResult, openBreedProfile }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title="Your result" onBack={() => setScreen("preview")} right={<Pressable onPress={saveResult} style={styles.iconButton}><Ionicons name="bookmark-outline" size={22} color={theme.text} /></Pressable>} />
      <View style={styles.resultHero}>
        {imageUri && <Image source={{ uri: imageUri }} style={styles.resultImage} />}
        <View style={styles.resultCopy}>
          <View style={styles.confidenceBadge}><Ionicons name={prediction.prediction_quality === "good" ? "checkmark-circle" : "help-circle"} size={15} color={theme.accent} /><Text style={styles.confidenceBadgeText}>{prediction.prediction_quality === "good" ? "High confidence" : "Low confidence"}</Text></View>
          <Text style={styles.resultHeading}>{prediction.prediction_quality === "good" ? "We found a likely match!" : "Here are the closest matches"}</Text>
        </View>
      </View>
      <View style={styles.resultCard}><View style={styles.resultCardTop}><Text style={styles.resultBreed}>{top.breed}</Text><Text style={styles.resultPercent}>{percent(top.confidence)}</Text></View><View style={styles.meter}><View style={[styles.meterFill, { width: `${Math.round(top.confidence * 100)}%` }]} /></View><Text style={styles.confidence}>{percent(top.confidence)} confidence</Text></View>
      {prediction.prediction_quality === "uncertain" && <Text style={styles.subtitle}>This dog may be a mixed breed, or the photo may not show enough detail.</Text>}
      <Text style={styles.sectionTitle}>Other possible matches</Text>
      {prediction.matches.slice(1).map(match => (
        <View key={match.breed_id} style={styles.match}><Text style={styles.matchName}>{match.breed}</Text><Text style={styles.matchScore}>{percent(match.confidence)}</Text></View>
      ))}
      <View style={styles.actionRow}>
        <Action icon="paw-outline" label="Explore this breed" onPress={() => openBreedProfile({ id: top.breed_id, name: top.breed }, "results")} />
        <Action icon="camera-reverse-outline" label="Try another photo" onPress={() => setScreen("home")} />
      </View>
      <Pressable onPress={() => Share.share({ message: `DetectoDog thinks this is a ${top.breed} (${percent(top.confidence)} confidence).` })} style={styles.share}><Ionicons name="share-social-outline" size={19} color={theme.accent} /><Text style={styles.shareText}>Share this result</Text></Pressable>
      <Text style={styles.disclaimer}>{prediction.disclaimer}</Text>
      <PawTrail />
    </ScrollView>
  );
}
