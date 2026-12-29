import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";

import { styles } from "../styles";

export function ScanLine() {
  const progress = useRef(new Animated.Value(0)).current;
  const [frameHeight, setFrameHeight] = useState(0);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, { toValue: 1, duration: 750, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(progress, { toValue: 0, duration: 750, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [progress]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} onLayout={event => setFrameHeight(event.nativeEvent.layout.height)}>
      <Animated.View
        style={[
          styles.scanLine,
          { transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, frameHeight - 54)] }) }] },
        ]}
      />
    </View>
  );
}
