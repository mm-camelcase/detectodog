import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_500Medium,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  useFonts,
} from "@expo-google-fonts/playfair-display";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import { getBreedInfo, identifyDog } from "./src/api";
import { SUPPORTED_BREEDS } from "./src/breeds";
import type { SupportedBreed } from "./src/breeds";
import { AnalysingScreen } from "./src/screens/AnalysingScreen";
import { BreedsScreen } from "./src/screens/BreedsScreen";
import { ErrorScreen } from "./src/screens/ErrorScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { NotDogScreen } from "./src/screens/NotDogScreen";
import { PreviewScreen } from "./src/screens/PreviewScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { ResultsScreen } from "./src/screens/ResultsScreen";
import { styles } from "./src/styles";
import { theme } from "./src/theme";
import type { BreedInfo, Prediction, SavedResult, Screen } from "./src/types";

const HISTORY_KEY = "detectodog.history.v1";
const MIN_ANALYSIS_MS = 1000;

function wait(milliseconds: number) {
  return new Promise(resolve => setTimeout(resolve, milliseconds));
}

export default function App() {
  const [fontsLoaded] = useFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_500Medium,
    PlayfairDisplay_600SemiBold,
    PlayfairDisplay_700Bold,
  });
  const [screen, setScreen] = useState<Screen>("home");
  const [imageUri, setImageUri] = useState<string>();
  const [prediction, setPrediction] = useState<Prediction>();
  const [history, setHistory] = useState<SavedResult[]>([]);
  const [error, setError] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [breedInfo, setBreedInfo] = useState<BreedInfo>();
  const [breedInfoLoading, setBreedInfoLoading] = useState(false);
  const [breedInfoError, setBreedInfoError] = useState("");
  const [breedSearch, setBreedSearch] = useState("");
  const [profileBreed, setProfileBreed] = useState<SupportedBreed>();
  const [profileReturn, setProfileReturn] = useState<"breeds" | "results">("results");

  useEffect(() => {
    AsyncStorage.getItem(HISTORY_KEY).then(value => value && setHistory(JSON.parse(value))).catch(() => undefined);
    if (Platform.OS === "web" && typeof document !== "undefined") {
      let manifest = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
      if (!manifest) {
        manifest = document.createElement("link");
        manifest.rel = "manifest";
        manifest.href = "/manifest.webmanifest";
        document.head.appendChild(manifest);
      }
      document.documentElement.style.backgroundColor = theme.bg;
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("/service-worker.js").catch(() => undefined);
    }
  }, []);

  async function choose(source: "camera" | "library") {
    if (selecting) return;
    setSelecting(true);
    try {
      if (source === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Alert.alert("Permission needed", "Allow camera access to take a dog photo.");
          return;
        }
      }

      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.65 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.65 });

      if (result.canceled) return;
      const selected = result.assets[0];
      if (!selected) return;

      // Re-encode selected content URIs into a small local JPEG before upload.
      // If a device cannot manipulate a provider URI, retain the selected URI
      // so the user can still continue and receive a useful upload error.
      let preparedUri = selected.uri;
      try {
        const resized = await ImageManipulator.manipulateAsync(
          selected.uri,
          selected.width && selected.width > 1600 ? [{ resize: { width: 1600 } }] : [],
          { compress: 0.65, format: ImageManipulator.SaveFormat.JPEG },
        );
        preparedUri = resized.uri;
      } catch {
        // Android's system picker can return provider-specific URIs that some
        // image codecs cannot re-encode. React Native can upload these directly.
      }

      setImageUri(preparedUri);
      setPrediction(undefined);
      setScreen("preview");
    } catch (reason) {
      Alert.alert(
        "Couldn’t open that photo",
        reason instanceof Error ? reason.message : "Please choose another image and try again.",
      );
    } finally {
      setSelecting(false);
    }
  }

  async function analyse() {
    if (!imageUri) return;
    const startedAt = Date.now();
    setScreen("analysing");
    try {
      const result = await identifyDog(imageUri);
      await wait(Math.max(0, MIN_ANALYSIS_MS - (Date.now() - startedAt)));
      setPrediction(result);
      setScreen(result.prediction_quality === "not_dog" ? "notDog" : "results");
    } catch (reason) {
      await wait(Math.max(0, MIN_ANALYSIS_MS - (Date.now() - startedAt)));
      setError(reason instanceof Error ? reason.message : "Something went wrong.");
      setScreen("error");
    }
  }

  async function saveResult() {
    if (!prediction || !imageUri) return;
    const next = [{ ...prediction, id: `${Date.now()}`, imageUri, createdAt: new Date().toISOString() }, ...history].slice(0, 20);
    setHistory(next);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    Alert.alert("Saved", "This identification is now in Previous results.");
  }

  function openSaved(item: SavedResult) {
    setImageUri(item.imageUri);
    setPrediction(item);
    setScreen("results");
  }

  async function openBreedProfile(breed: SupportedBreed, returnTo: "breeds" | "results") {
    setProfileBreed(breed);
    setProfileReturn(returnTo);
    setScreen("profile");
    setBreedInfo(undefined);
    setBreedInfoError("");
    setBreedInfoLoading(true);
    try {
      setBreedInfo(await getBreedInfo(breed.id));
    } catch (reason) {
      setBreedInfoError(reason instanceof Error ? reason.message : "Breed details are not available right now.");
    } finally {
      setBreedInfoLoading(false);
    }
  }

  const top = prediction?.matches[0];
  const normalisedSearch = breedSearch.trim().toLocaleLowerCase();
  const visibleBreeds = normalisedSearch
    ? SUPPORTED_BREEDS.filter(breed => breed.name.toLocaleLowerCase().includes(normalisedSearch))
    : SUPPORTED_BREEDS;

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
    <LinearGradient colors={["#7B3FE4", "#6A2ED6"]} style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.safe} edges={["top", "left", "right", "bottom"]}>
        {screen === "home" && <HomeScreen setScreen={setScreen} choose={choose} />}
        {screen === "breeds" && <BreedsScreen breedSearch={breedSearch} setBreedSearch={setBreedSearch} visibleBreeds={visibleBreeds} setScreen={setScreen} openBreedProfile={openBreedProfile} />}
        {screen === "preview" && imageUri && <PreviewScreen imageUri={imageUri} setScreen={setScreen} choose={choose} analyse={analyse} />}
        {screen === "analysing" && <AnalysingScreen imageUri={imageUri} />}
        {screen === "results" && prediction && top && <ResultsScreen prediction={prediction} top={top} imageUri={imageUri} setScreen={setScreen} saveResult={saveResult} openBreedProfile={openBreedProfile} />}
        {screen === "notDog" && <NotDogScreen choose={choose} />}
        {screen === "profile" && profileBreed && <ProfileScreen profileBreed={profileBreed} profileReturn={profileReturn} breedInfo={breedInfo} breedInfoLoading={breedInfoLoading} breedInfoError={breedInfoError} setScreen={setScreen} />}
        {screen === "history" && <HistoryScreen history={history} setScreen={setScreen} openSaved={openSaved} />}
        {screen === "error" && <ErrorScreen error={error} setScreen={setScreen} analyse={analyse} />}
      </SafeAreaView>
    </LinearGradient>
    </SafeAreaProvider>
  );
}
