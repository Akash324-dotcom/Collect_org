import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../App";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

const ProfileField = ({ label, value, colors, isLink }) => {
  if (!value) return null;

  const openLink = async () => {
    let url = value;

    if (!url.startsWith("http")) {
      url = "https://" + url;
    }

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.log("Could not open link:", error);
    }
  };

  return (
    <View style={styles.fieldContainer}>
      <Text style={[styles.smallLabel, { color: colors.subtext }]}>
        {label}
      </Text>

      {isLink ? (
        <TouchableOpacity
          onPress={openLink}
          style={[
            styles.fieldBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {value}
          </Text>
        </TouchableOpacity>
      ) : (
        <View
          style={[
            styles.fieldBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.fieldValue, { color: colors.text }]}>
            {value}
          </Text>
        </View>
      )}
    </View>
  );
};
export default function UserProfileView({ navigation, route }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { userId, userName } = route.params || {};

  const [profile, setProfile] = useState({
    name: "",
    github: "",
    linkedin: "",
    bio: "",
    points: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!userId) return;

      try {
        const docRef = doc(db, "users", userId);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setProfile(docSnap.data());
        } else {
          setProfile((prev) => ({
            ...prev,
            name: userName || "User",
          }));
        }
      } catch (error) {
        console.log("Error fetching profile:", error);
      }
    };

    fetchProfile();
  }, [userId]);

  return (
    <SafeAreaView
      style={[styles.mainContainer, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {`${profile?.name || userName || "User"}'s Profile`}
        </Text>

        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons
            name={isDarkMode ? "sunny" : "moon"}
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.container,
          { backgroundColor: colors.background },
        ]}
      >
        <View style={styles.imageContainer}>
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: "https://placedog.net/500/500" }}
              style={styles.profileImage}
            />
          </View>
        </View>

        <ProfileField
          label="Name"
          value={profile.name || userName}
          colors={colors}
        />

        <ProfileField
          label="GitHub"
          value={profile.github}
          colors={colors}
          isLink
        />

        <ProfileField
          label="LinkedIn"
          value={profile.linkedin}
          colors={colors}
          isLink
        />

        <ProfileField
          label="Bio"
          value={profile.bio}
          colors={colors}
        />

        <ProfileField
          label="Points"
          value={profile.points}
          colors={colors}
        />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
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
    backgroundColor: "#ccc",
  },
  fieldContainer: {
    marginBottom: 18,
  },
  smallLabel: {
    fontSize: 12,
    marginBottom: 4,
    marginLeft: 8,
  },
  fieldBox: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  fieldValue: {
    fontSize: 16,
  },
  placeholder: {
    fontSize: 16,
  },
});