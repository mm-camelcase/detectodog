import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Image, Linking, Pressable, ScrollView, Text, View } from "react-native";

import type { SupportedBreed } from "../breeds";
import { Action } from "../components/Action";
import { Header } from "../components/Header";
import { PawTrail } from "../components/PawTrail";
import { styles } from "../styles";
import { theme } from "../theme";
import type { BreedInfo, Screen } from "../types";

type Props = {
  profileBreed: SupportedBreed;
  profileReturn: "breeds" | "results";
  breedInfo?: BreedInfo;
  breedInfoLoading: boolean;
  breedInfoError: string;
  setScreen: (screen: Screen) => void;
};

export function ProfileScreen({ profileBreed, profileReturn, breedInfo, breedInfoLoading, breedInfoError, setScreen }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title="Breed profile" onBack={() => setScreen(profileReturn)} />
      <View style={styles.profileIcon}>{breedInfo?.image_url ? <Image source={{ uri: breedInfo.image_url }} style={styles.profileImage} /> : <Ionicons name="paw" size={54} color={theme.accent} />}</View>
      <Text style={styles.title}>{profileBreed.name}</Text>
      {breedInfoLoading && <ActivityIndicator size="large" color={theme.accent} />}
      {breedInfoError ? <Text style={styles.subtitle}>{breedInfoError}</Text> : breedInfo && <>
        <Text style={styles.subtitle}>{breedInfo.description}</Text>
        <View style={styles.factGrid}>
          {[
            ["Origin", [breedInfo.origin.region, breedInfo.origin.country].filter(Boolean).join(", ") || "Not listed"],
            ["Typical size", `${breedInfo.weight_kg.min ?? "?"}–${breedInfo.weight_kg.max ?? "?"} kg · ${breedInfo.height_cm.min ?? "?"}–${breedInfo.height_cm.max ?? "?"} cm`],
            ["Lifespan", `${breedInfo.life_years.min ?? "?"}–${breedInfo.life_years.max ?? "?"} years`],
            ["Energy", breedInfo.traits.energy ? `${breedInfo.traits.energy}/5` : "Not listed"],
            ["Grooming", breedInfo.traits.grooming ? `${breedInfo.traits.grooming}/5` : "Not listed"],
            ["Trainability", breedInfo.traits.trainability ? `${breedInfo.traits.trainability}/5` : "Not listed"],
            ["Coat", [breedInfo.coat.type, breedInfo.coat.length].filter(Boolean).join(" · ") || "Not listed"],
            ["Coat colours", breedInfo.coat.colors.length > 0 ? breedInfo.coat.colors.join(", ") : "Not listed"],
            ["Hypoallergenic", breedInfo.hypoallergenic == null ? "Not listed" : breedInfo.hypoallergenic ? "Yes" : "No"],
            ["Daily exercise", breedInfo.traits.exercise_minutes ? `${breedInfo.traits.exercise_minutes} minutes` : "Not listed"],
          ].map(([label, value]) => <View key={label} style={styles.fact}><Text style={styles.factLabel}>{label}</Text><Text style={styles.factValue}>{value}</Text></View>)}
        </View>
        {breedInfo.traits.temperament.length > 0 && <View style={styles.note}><Ionicons name="heart-outline" size={18} color={theme.accent} /><Text style={styles.noteText}>{breedInfo.traits.temperament.join(" · ")}</Text></View>}
        <Pressable onPress={() => Linking.openURL(breedInfo.provider_url)}><Text style={[styles.disclaimer, styles.providerLink]}>Powered by {breedInfo.provider}</Text></Pressable>
      </>}
      <Action icon="camera-outline" label="Identify another dog" onPress={() => setScreen("home")} />
      <PawTrail />
    </ScrollView>
  );
}
