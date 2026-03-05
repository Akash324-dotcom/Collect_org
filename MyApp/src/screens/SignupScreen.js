import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { createUserWithEmailAndPassword, updateProfile, sendEmailVerification, signOut } from "firebase/auth";
import { auth } from "../../firebaseConfig";


const emailOk = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email.trim());
const passwordOk = (pw) => pw.length >= 8 && /[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw);
const passwordHint = "Password must be 8+ chars and include upper, lower, number, and symbol.";

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const isEmailValid = emailOk(email);
  const isPasswordValid = passwordOk(password);
  const isNameValid = name.trim().length > 0;
  const canSubmit = isNameValid && isEmailValid && isPasswordValid && !loading;

  const onSignup = async () => {
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      
      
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
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      <TextInput 
        style={[styles.input, email.length > 0 && !isEmailValid && styles.inputError]} 
        placeholder="Email" 
        autoCapitalize="none" 
        value={email} 
        onChangeText={setEmail} 
      />
      <TextInput 
        style={[styles.input, password.length > 0 && !isPasswordValid && styles.inputError]} 
        placeholder="Password" 
        secureTextEntry 
        value={password} 
        onChangeText={setPassword} 
      />
      {!isPasswordValid && password.length > 0 && <Text style={styles.errorText}>{passwordHint}</Text>}
      
      <Pressable style={[styles.button, !canSubmit && styles.buttonDisabled]} onPress={onSignup} disabled={!canSubmit}>
        <Text style={styles.buttonText}>{loading ? "Creating..." : "Sign up"}</Text>
      </Pressable>
      <Pressable onPress={() => navigation.navigate("Login")}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({

container: { flex: 1, padding: 24, justifyContent: "center" },

  title: { fontSize: 28, fontWeight: "700", marginBottom: 18 },

  input: {

    borderWidth: 1, borderColor: "#ddd", borderRadius: 10,

    paddingHorizontal: 14, paddingVertical: 12, marginBottom: 12,

  },

  inputError: { borderColor: "#ff4d4d" }, 

  errorText: { color: "#ff4d4d", fontSize: 12, marginBottom: 12 },

  button: { backgroundColor: "#2e6ef7", paddingVertical: 12, borderRadius: 10, alignItems: "center" },

  buttonDisabled: { backgroundColor: "#a5c4ff" }, 

  buttonText: { color: "white", fontWeight: "700", fontSize: 16 },

  link: { marginTop: 14, color: "#2e6ef7", fontWeight: "600", textAlign: 'center' },

});