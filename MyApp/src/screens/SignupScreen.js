import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert, SafeAreaView, ImageBackground, Image, TouchableOpacity } from "react-native";
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification, signOut } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";
import { useTheme } from "../../App";

const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim());
const passwordOk = (pw) => pw.length >= 8 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw);
const passwordHint = "Password must be 8+ chars and include upper, lower, number, and symbol.";

export default function SignupScreen({ navigation }) {
  const { colors } = useTheme();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [showOptional, setShowOptional] = useState(false);

  const isEmailValid = emailOk(email);
  const isPasswordValid = passwordOk(password);
  const isNameValid = name.trim().length > 0;
  const canSubmit = isNameValid && isEmailValid && isPasswordValid && !loading;


  const onSignup = async () => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
      const userID = userCredential.user.uid;

      const normalizeUrl = (s) => {
        const t = (s || "").trim();
        if (!t) return "";
        return t.startsWith("http://") || t.startsWith("https://") ? t : `https://${t}`;
    };

      const cleanLinkedin = normalizeUrl(linkedin);
      const cleanGithub = normalizeUrl(github);
      const cleanBio = (bio || "").trim();

      const profileData = {
      name: name.trim(),
      email: userCredential.user.email,
      createdAt: serverTimestamp(),
      ...(cleanLinkedin ? { linkedin: cleanLinkedin } : {}),
      ...(cleanGithub ? { github: cleanGithub } : {}),
      ...(cleanBio ? { bio: cleanBio } : {}),
      //Adding points functionality for each user with 0 points at sign-up
      points: 0,
    };

      await setDoc(doc(db, "users", userID), profileData);
      
      
      await updateProfile(userCredential.user, { displayName: name.trim() });
      
      
      await sendEmailVerification(userCredential.user);
      
      
      await signOut(auth);

      Alert.alert(
        "Verify your email",
        `A link has been sent to ${email.trim()}. Please verify then log in.`,
        [{ text: "OK", onPress: () => navigation.navigate("Login") }]
      );
    } catch (error) {
      Alert.alert("Signup Failed", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
  <SafeAreaView style={styles.container}>
    <ImageBackground
      source={(require("../../assets/Texture_Bg-1.jpg"))}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
    >
      <View style={styles.bgOverlay} />

      {}
      <View style={styles.inner}>
        <View style={styles.header}>
          <Image
          source={require("../../assets/250-Black.png")}
          style={styles.logo}
          resizeMode="contain"
          />
          <Text style={styles.tagline}>Create an account to join the community.</Text>
        </View>

    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={styles.label}>Name</Text>
      <TextInput
        style={styles.input}
        placeholder="Your name"
        placeholderTextColor="rgba(255,255,255,0.55)"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={[styles.input, email.length > 0 && !isEmailValid && styles.inputError]}
        placeholder="you@example.com"
        placeholderTextColor="rgba(255,255,255,0.55)"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={[styles.input, password.length > 0 && !isPasswordValid && styles.inputError]}
        placeholder="••••••••"
        placeholderTextColor="rgba(255,255,255,0.55)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {!isPasswordValid && password.length > 0 && (
        <Text style={styles.helperText}>{passwordHint}</Text>
      )}
      <TouchableOpacity
        style={styles.dropdownHeader}
        onPress={() => setShowOptional((v) => !v)}
        activeOpacity={0.8}
      >
        <Text style={styles.dropdownHeaderText}>Optional details</Text>
        <Text style={styles.dropdownChevron}>{showOptional ? "▲" : "▼"}</Text>
    </TouchableOpacity>
      {showOptional && (

     <View style={styles.optionalBox}>
      <TextInput
        style={[styles.input, styles.optionalInput]}
        placeholder="LinkedIn URL (optional)"
        autoCapitalize="none"
        value={linkedin}
        onChangeText={setLinkedin}
      />

      <TextInput
        style={[styles.input, styles.optionalInput]}
        placeholder="GitHub URL (optional)"
        autoCapitalize="none"
        value={github}
        onChangeText={setGithub}
      />

      <TextInput
        style={[styles.input, styles.optionalInput, { height: 90 }]}
        placeholder="Short bio (optional)"
        multiline
        value={bio}
        onChangeText={setBio}
      />
      </View>
 )}
      <Pressable
        style={[styles.primaryButton, !canSubmit && styles.primaryButtonDisabled]}
        onPress={onSignup}
        disabled={!canSubmit}
      >
        <Text style={styles.primaryButtonText}>{loading ? "Creating..." : "Sign Up"}</Text>
      </Pressable>

      <Pressable onPress={() => navigation.navigate("Login")} style={{ marginTop: 14 }}>
        <Text style={styles.link}>Already have an account? Log in</Text>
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
    paddingHorizontal: 22,
    justifyContent: "center",
  },
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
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

  brand: {
    fontSize: 36,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 0.4,
  },

  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: "rgba(255,255,255,0.75)",
    textAlign: "center",
  },

  card: {
    borderWidth: 1,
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

  inputError: {
    borderColor: "#FF4D4D",
  },

  helperText: {
    marginTop: 10,
    color: "rgba(255,255,255,0.75)",
    fontSize: 12,
    lineHeight: 16,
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
optionalBox: {
  marginTop: 12,
},

optionalInput: {
  marginBottom: 12,          // spacing between boxes
  color: "#fff",             // ensures typed text is white
},


});