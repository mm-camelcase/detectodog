import { Ionicons } from "@expo/vector-icons";
import { Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import type { SupportedBreed } from "../breeds";
import { Header } from "../components/Header";
import { PawTrail } from "../components/PawTrail";
import { styles } from "../styles";
import { theme } from "../theme";
import type { Screen } from "../types";

type Props = {
  breedSearch: string;
  setBreedSearch: (search: string) => void;
  visibleBreeds: SupportedBreed[];
  setScreen: (screen: Screen) => void;
  openBreedProfile: (breed: SupportedBreed, returnTo: "breeds" | "results") => void;
};

export function BreedsScreen({ breedSearch, setBreedSearch, visibleBreeds, setScreen, openBreedProfile }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <Header title="Browse breeds" onBack={() => setScreen("home")} />
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={21} color={theme.accent} />
        <TextInput
          accessibilityLabel="Search supported dog breeds"
          autoCapitalize="words"
          autoCorrect={false}
          clearButtonMode="while-editing"
          onChangeText={setBreedSearch}
          placeholder="Search 120 breeds"
          placeholderTextColor={theme.dim}
          returnKeyType="search"
          style={styles.searchInput}
          value={breedSearch}
        />
        {breedSearch.length > 0 && Platform.OS !== "ios" && <Pressable accessibilityLabel="Clear search" onPress={() => setBreedSearch("")}><Ionicons name="close-circle" size={20} color={theme.muted} /></Pressable>}
      </View>
      <Text style={styles.searchCount}>{visibleBreeds.length} {visibleBreeds.length === 1 ? "breed" : "breeds"}</Text>
      {visibleBreeds.length > 0 ? visibleBreeds.map(breed => (
        <Pressable key={breed.id} onPress={() => openBreedProfile(breed, "breeds")} style={({ pressed }) => [styles.breedRow, pressed && styles.pressed]}>
          <View style={styles.breedRowIcon}><Ionicons name="paw" size={17} color={theme.accent} /></View>
          <Text style={styles.breedRowName}>{breed.name}</Text>
          <Ionicons name="chevron-forward" size={19} color={theme.muted} />
        </Pressable>
      )) : <View style={styles.emptySearch}><Ionicons name="search-outline" size={44} color={theme.accent} /><Text style={styles.sectionTitle}>No supported breed found</Text><Text style={[styles.subtitle, styles.centerText]}>Try a shorter or different breed name.</Text></View>}
      <PawTrail />
    </ScrollView>
  );
}
