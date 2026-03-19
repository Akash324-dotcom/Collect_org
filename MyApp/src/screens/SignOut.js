import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { auth } from "../../firebaseConfig";
import { signOut } from "firebase/auth";
import { useTheme } from "../../App";
import { Ionicons } from '@expo/vector-icons';

export default function Sign_Out({ navigation }) {
  const { colors } = useTheme();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // App.js automatically switches screens when 'user' becomes null
    } catch (error) {
      Alert.alert("Error", "Failed to log out.");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="log-out" size={80} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>Log Out?</Text>
        <Text style={[styles.subtitle, { color: colors.subtext }]}>
          Are you sure you want to exit?
        </Text>

        <TouchableOpacity 
          style={[styles.logoutBtn, { backgroundColor: colors.primary }]} 
          onPress={handleLogout}
        >
          <Text style={styles.logoutBtnText}>Yes, Sign Out</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.cancelBtn} 
          onPress={() => navigation.goBack()}
        >
          <Text style={[styles.cancelBtnText, { color: colors.subtext }]}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', padding: 30, borderRadius: 25, alignItems: 'center', borderWidth: 1 },
  title: { fontSize: 24, fontWeight: '800', marginTop: 15 },
  subtitle: { fontSize: 16, textAlign: 'center', marginTop: 10, marginBottom: 30 },
  logoutBtn: { width: '100%', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  logoutBtnText: { color: 'white', fontSize: 16, fontWeight: '700' },
  cancelBtn: { marginTop: 15, padding: 10 },
  cancelBtnText: { fontSize: 15, fontWeight: '600' },
});