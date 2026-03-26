import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert, SafeAreaView, Image, ImageBackground, TouchableOpacity } from "react-native";
import { signInWithEmailAndPassword, signOut, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebaseConfig";

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = email.trim().length > 0 && password.length > 0 && !loading;

  const onLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Fill in all fields.");
    
    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      
      // Check if email is verified
      if (!userCredential.user.emailVerified) {
        await signOut(auth); // Log them back out
        Alert.alert("Verify Email", "Please verify your email before logging in.");
        return;
      }
      // navigation.replace("Main")
    } catch (error) {
      Alert.alert("Login failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if(!email.trim()){
      Alert.alert("Missing email", "Please enter your email address first");
      return;
    }

    try{
      await sendPasswordResetEmail(auth, email.trim());
      Alert.alert("Password reset sent", "Check your email for a password reset link");
    }catch(error){
      let message = "Something went wrong. PLease try again";
      if (error.code === "auth/invalid-email") {
      message = "That email address is not valid.";
    } else if (error.code === "auth/user-not-found") {
      message = "No account was found with that email.";
    } else if (error.code === "auth/too-many-requests") {
      message = "Too many attempts. Please try again later.";
    }

    Alert.alert("Reset failed", message);
    console.log("Forgot password error:", error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground 
      source={require("../../assets/Texture_Bg-1.jpg")}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
      >
        <View style={styles.bgOverlay}></View>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Image
            source={require("../../assets/250-Black.png")}
            style={styles.logo}
            resizeMode="contain"/>
            <Text style={styles.tagline}>Log in to continue building with the community</Text>
                      </View>

          <View style={styles.card}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor="rgba(255,255,255,0.55)"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor="rgba(255,255,255,0.55)"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            <Pressable
              style={[styles.primaryButton, !canSubmit && styles.primaryButtonDisabled]}
              onPress={onLogin}
              disabled={!canSubmit}
            >
              <Text style={styles.primaryButtonText}>{loading ? "Logging In..." : "Log In"}</Text>
            </Pressable>
            <TouchableOpacity onPress={handleForgotPassword}>
              <Text style={{ color: "#007AFF", marginTop: 10, textAlign: "right" }}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <Pressable onPress={() => navigation.navigate("Signup")} style={{ marginTop: 14 }}>
              <Text style={styles.link}>Don’t have an account? Sign up</Text>
            </Pressable>
          </View>
        </View>
        
      </ImageBackground>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F19",
  },

  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
  },

  inner: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 22,
  },

  header: {
    alignItems: "center",
    marginBottom: 18,
  },

  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
  },

  card: {
    backgroundColor: "#aaaaaa",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 18,
    padding: 16,
  },

  label: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 13,
    marginBottom: 6,
    marginTop: 10,
  },

  input: {
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: "#fff",
  },

  primaryButton: {
    backgroundColor: "#00FF71",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 16,
  },

  primaryButtonDisabled: {
    opacity: 0.55,
  },

  primaryButtonText: {
    color: "black",
    fontSize: 16,
    fontWeight: "800",
  },

  link: {
    textAlign: "center",
    color: "rgba(255,255,255,0.9)",
    fontWeight: "700",
  },

  logo: {
    width: 180,
    height: 60,
    marginBottom: 8,
  },
});