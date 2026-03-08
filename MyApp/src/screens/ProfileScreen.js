import React, { useEffect,useState } from "react";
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
import { useTheme } from "../../App"; 
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

// function to display profile information and placeholders
const ProfileField = ({ label, field, profile, setProfile, isEditing }) => {
    const hasValue = profile?.[field] !== undefined && profile?.[field] !== null;

    return (
      <View style={styles.fieldContainer}>
        {hasValue && (
          <Text style={styles.smallLabel}>{label}</Text>
        )}

        <View style={styles.fieldBox}>
          {isEditing && field !== "points" ? (
            <TextInput
              value={String(profile?.[field] ?? "")}
              onChangeText={(text) =>
                setProfile({ ...profile, [field]: text })
              }
              placeholder={label}
              placeholderTextColor="#aaa"
              style={styles.fieldValue}
            />
          ) : (
            <Text style={hasValue ? styles.fieldValue : styles.placeholder}>
              {profile?.[field] ?? label}
            </Text>
          )}
        </View>
      </View>
    );
  };

export default function ProfileScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [image, setImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    github: "",
    linkedin: "",
    bio: "",
  });
  
  // function to fetch user profile from firebase
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;

        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          console.log(docSnap.data());
          setProfile(docSnap.data());
        }
      } catch (error) {
        console.log("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, []);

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

  // function to update profile information in firebase
  const saveProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const docRef = doc(db, "users", user.uid);

      await setDoc(
        docRef,
        {
          ...profile,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setIsEditing(false);

      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.log("Error saving profile:", error);
      Alert.alert("Error", "Could not save profile.");
    }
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

        <ProfileField
          label="Name"
          field="name"
          profile={profile}
          setProfile={setProfile}
          isEditing={isEditing}
        />

        <ProfileField
          label="GitHub"
          field="github"
          profile={profile}
          setProfile={setProfile}
          isEditing={isEditing}
        />

        <ProfileField
          label="LinkedIn"
          field="linkedin"
          profile={profile}
          setProfile={setProfile}
          isEditing={isEditing}
        />

        <ProfileField
          label="Bio"
          field="bio"
          profile={profile}
          setProfile={setProfile}
          isEditing={isEditing}
        />

        <ProfileField
          label="Your points"
          field="points"
          profile={profile}
          setProfile={setProfile}
          isEditing={isEditing}
        />

        <TouchableOpacity
          style={[styles.bottomEditButton, { backgroundColor: colors.text }]}
          onPress={() => {
            if (isEditing) {
              saveProfile();
            } else {
              setIsEditing(true);
            }
          }}
        >
          <Text style={[styles.bottomEditText, { color: colors.background }]}>
            {isEditing ? "Save Profile" : "Edit Profile"}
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
  fieldContainer: {
  marginBottom: 18,
},
smallLabel: {
  fontSize: 12,
  color: "#888",
  marginBottom: 4,
  marginLeft: 8,
},
fieldBox: {
  backgroundColor: "#f2f2f2",
  borderRadius: 10,
  paddingVertical: 14,
  paddingHorizontal: 14,
  borderWidth: 1,
  borderColor: "#e0e0e0",
},
fieldValue: {
  fontSize: 16,
  color: "#222",
},
placeholder: {
  fontSize: 16,
  color: "#aaa",
},
});
