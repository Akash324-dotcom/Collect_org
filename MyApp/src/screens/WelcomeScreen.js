import React, { useEffect } from "react";
import { SafeAreaView, ImageBackground, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

export default function WelcomeScreen({ navigation }) {
  const opacity = useSharedValue(0);
  const scaleY = useSharedValue(0.6);
  const glow = useSharedValue(0);

  useEffect(() => {
    opacity.value = withSequence(
      withTiming(1, { duration: 400 }),
      withTiming(0.45, { duration: 120 }),
      withTiming(1, { duration: 160 }),
      withTiming(0.7, { duration: 120 }),
      withTiming(1, { duration: 200 })
    );

    scaleY.value = withSequence(
      withTiming(1.07, { duration: 350, easing: Easing.out(Easing.quad) }),
      withTiming(1.0, { duration: 220 })
    );

    glow.value = withDelay(
      250,
      withSequence(
        withTiming(1, { duration: 300 }),
        withTiming(0, { duration: 600 })
      )
    );
  }, []);

  const screenStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scaleY: scaleY.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value * 0.55,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/Collect_BG.jpg")}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      >
        {/* Flicker overlay (adjust top/left/width/height to match screen) */}
        <Animated.View style={[styles.screenOverlay, screenStyle]} pointerEvents="none">
          <Animated.View style={[styles.glow, glowStyle]} />
        </Animated.View>

        {/* Your UI */}
        <View style={styles.overlay}>
  {/* TOP TEXT */}
  <View style={styles.topSection}>
    <Text style={styles.title}>Welcome to Collect</Text>
    <Text style={styles.subtitle}>
      Share projects, discover creators, and join the community.
    </Text>
  </View>

  {/* BOTTOM BUTTONS */}
  <View style={styles.bottomSection}>
    <TouchableOpacity
      style={styles.primaryButton}
      onPress={() => navigation.navigate("Signup")}
    >
      <Text style={styles.primaryText}>Sign Up</Text>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.secondaryButton}
      onPress={() => navigation.navigate("Login")}
    >
      <Text style={styles.secondaryText}>Log In</Text>
    </TouchableOpacity>
  </View>
</View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 70,
    justifyContent: "space-between",
  },
  content: { paddingHorizontal: 30, alignItems: "center" },

  title: { 
    color: "#fff", fontSize: 34, fontWeight: "800", marginBottom: 30 
},
topSection: {
  alignItems: "center",
},

bottomSection: {
  width: "100%",
},
title: {
  color: "#fff",
  fontSize: 34,
  fontWeight: "800",
  textAlign: "center",
  marginBottom: 10,
},

subtitle: {
  color: "#eee",
  fontSize: 16,
  textAlign: "center",
  lineHeight: 22,
},
  primaryButton: {
    width: "100%",
    backgroundColor: "#00FF71",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryText: { color: "black", fontSize: 16, fontWeight: "800" },

  secondaryButton: {
    width: "100%",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.8)",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryText: { color: "white", fontSize: 16, fontWeight: "700" },

  screenOverlay: {
    position: "absolute",
    zIndex: 10,         
    elevation: 10,
    top: "34%",
    left: "25%",
    width: "50%",
    height: "18%",
    borderRadius: 10,
    backgroundColor: "rgba(140,255,190,0.10)",
    overflow: "hidden",
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(140,255,190,1)",
  },
});