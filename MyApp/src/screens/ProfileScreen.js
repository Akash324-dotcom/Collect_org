import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Image,
  TouchableOpacity,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

export default function ProfileScreen({ navigation }) {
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
    <SafeAreaView style={styles.mainContainer}>
      {/* MATCHING HEADER START */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Text style={styles.menuIcon}>≡</Text>
        </TouchableOpacity>
        
        <Text style={{ fontSize: 20, fontWeight: 'bold' }}>My Profile</Text>
        
        {/* Empty view to balance the flex layout and keep title centered */}
        <View style={{ width: 32 }} /> 
      </View>
      {/* MATCHING HEADER END */}

      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={image ? { uri: image } : { uri: "https://placedog.net/500/500" }}
              style={styles.profileImage}
            />
            <TouchableOpacity style={styles.editButton} onPress={openImageOptions}>
              <Text style={styles.editButtonText}>✎</Text>
            </TouchableOpacity>
          </View>
        </View>

        {isEditing ? (
          <TextInput style={styles.input} value={name} onChangeText={setName} />
        ) : (
          <Text style={styles.displayText}>{name}</Text>
        )}
        <View style={styles.divider} />

        {isEditing ? (
          <TextInput style={styles.input} value={github} onChangeText={setGithub} />
        ) : (
          <Text style={styles.displayText}>{github}</Text>
        )}
        <View style={styles.divider} />

        {isEditing ? (
          <TextInput style={styles.input} value={linkedin} onChangeText={setLinkedin} />
        ) : (
          <Text style={styles.displayText}>{linkedin}</Text>
        )}
        <View style={styles.divider} />

        {isEditing ? (
          <TextInput
            style={[styles.input, styles.bioInput]}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        ) : (
          <Text style={styles.displayText}>{bio}</Text>
        )}
        <View style={styles.divider} />

        <TouchableOpacity
          style={styles.bottomEditButton}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Text style={styles.bottomEditText}>
            {isEditing ? "Save" : "Edit"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  menuIcon: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  mainContainer: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  displayText: { // Added for the profile text consistency
    fontSize: 16,
    color: '#333',
    paddingVertical: 5,
  },
  divider: {
    height: 1,
    backgroundColor: '#eee',
    marginVertical: 10,
  },
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: "#ffff",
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
  },
  editButton: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "#000",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 18,
  },
  input: {
    fontSize: 16,
    paddingVertical: 10,
  },
  bioInput: {
    height: 100,
    textAlignVertical: "top",
  },
  divider: {
    height: 2,
    marginVertical: 15,
  },
  bottomEditButton: {
  marginTop: 30,
  marginBottom: 40,
  alignSelf: "center",
  backgroundColor: "#000",
  paddingVertical: 12,
  paddingHorizontal: 40,
  borderRadius: 25,
  },
  bottomEditText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});