import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from "..\\App"; 

export default function ProfileScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [image, setImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("First Name Last Name");
  const [github, setGithub] = useState("GitHub Link (if provided)");
  const [linkedin, setLinkedin] = useState("LinkedIn Link (if provided)");
  const [bio, setBio] = useState("Biography");

  const openImageOptions = () => {
    Alert.alert("Profile Picture", "Choose an option", [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Choose from Gallery", onPress: pickFromGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      alert("Camera permission is required!");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  const pickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Gallery permission is required!");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  return (
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation?.openDrawer()}>
          <Text style={[styles.menuIcon, { color: colors.text }]}>☰</Text>
        </TouchableOpacity>
        
        <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>
        
        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons 
            name={isDarkMode ? "sunny" : "moon"} 
            size={24} 
            color={colors.primary} 
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={image ? { uri: image } : { uri: "https://placedog.net/500/500" }}
              style={styles.profileImage}
            />
            <TouchableOpacity 
              style={[styles.editButton, { backgroundColor: colors.primary }]} 
              onPress={openImageOptions}
            >
              <Text style={styles.editButtonText}>✎</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Name Field */}
        {isEditing ? (
          <TextInput 
            style={[styles.input, { color: colors.text, borderBottomColor: colors.primary, borderBottomWidth: 1 }]} 
            value={name} 
            onChangeText={setName} 
          />
        ) : (
          <Text style={[styles.displayText, { color: colors.text }]}>{name}</Text>
        )}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* GitHub Field */}
        {isEditing ? (
          <TextInput 
            style={[styles.input, { color: colors.text, borderBottomColor: colors.primary, borderBottomWidth: 1 }]} 
            value={github} 
            onChangeText={setGithub} 
          />
        ) : (
          <Text style={[styles.displayText, { color: colors.text }]}>{github}</Text>
        )}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* LinkedIn Field */}
        {isEditing ? (
          <TextInput 
            style={[styles.input, { color: colors.text, borderBottomColor: colors.primary, borderBottomWidth: 1 }]} 
            value={linkedin} 
            onChangeText={setLinkedin} 
          />
        ) : (
          <Text style={[styles.displayText, { color: colors.text }]}>{linkedin}</Text>
        )}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Bio Field */}
        {isEditing ? (
          <TextInput
            style={[styles.input, styles.bioInput, { color: colors.text, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 10 }]}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        ) : (
          <Text style={[styles.displayText, { color: colors.text }]}>{bio}</Text>
        )}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <TouchableOpacity
          style={[styles.bottomEditButton, { backgroundColor: colors.text }]}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Text style={[styles.bottomEditText, { color: colors.background }]}>
            {isEditing ? "Save" : "Edit Profile"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  menuIcon: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  container: {
    flexGrow: 1,
    padding: 20,
  },
  imageContainer: {
    alignItems: "center",
    marginVertical: 30,
  },
  imageWrapper: {
    position: "relative",
  },
  profileImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#ccc',
  },
  editButton: {
    position: "absolute",
    bottom: 5,
    right: 5,
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  editButtonText: {
    color: "#fff",
    fontSize: 18,
  },
  displayText: {
    fontSize: 16,
    paddingVertical: 5,
  },
  input: {
    fontSize: 16,
    paddingVertical: 10,
  },
  bioInput: {
    height: 100,
    textAlignVertical: "top",
    marginTop: 10,
  },
  divider: {
    height: 1,
    marginVertical: 15,
  },
  menuIconContainer: {
    gap: 6 
  },
  menuBar: { 
    width: 25, 
    height: 2, 
    borderRadius: 2 
  },
  bottomEditButton: {
    marginTop: 30,
    marginBottom: 40,
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    elevation: 2,
  },
  bottomEditText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
