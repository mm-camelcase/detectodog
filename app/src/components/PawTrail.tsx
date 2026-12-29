import { Ionicons } from "@expo/vector-icons";
import { View } from "react-native";

import { styles } from "../styles";
import { theme } from "../theme";

const pawTrail = [
  { left: "3%", bottom: 5, size: 24, opacity: 0.2, rotate: "-24deg" },
  { left: "15%", bottom: 31, size: 31, opacity: 0.34, rotate: "-8deg" },
  { left: "28%", bottom: 1, size: 40, opacity: 0.5, rotate: "14deg" },
  { left: "43%", bottom: 39, size: 20, opacity: 0.26, rotate: "-32deg" },
  { left: "52%", bottom: 5, size: 52, opacity: 0.45, rotate: "6deg" },
  { left: "70%", bottom: 35, size: 27, opacity: 0.32, rotate: "26deg" },
  { left: "80%", bottom: 1, size: 34, opacity: 0.42, rotate: "-14deg" },
  { right: "1%", bottom: 29, size: 22, opacity: 0.22, rotate: "18deg" },
] as const;

export function PawTrail() {
  return (
    <View pointerEvents="none" style={styles.pawTrail} accessibilityElementsHidden>
      {pawTrail.map((paw, index) => (
        <Ionicons
          key={index}
          name="paw"
          color={theme.text}
          size={paw.size}
          style={[styles.pawTrailItem, paw, { transform: [{ rotate: paw.rotate }] }]}
        />
      ))}
    </View>
  );
}
