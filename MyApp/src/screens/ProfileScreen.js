import React, { useEffect,useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Alert,
  Linking,
  FlatList,
  Modal
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useTheme } from "../../App"; 
import { useFocusEffect } from "@react-navigation/native";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

// function to display profile information and placeholders
const ProfileField = ({ label, field, profile, setProfile, isEditing, colors }) => {
  const rawValue = profile?.[field];
  const value = rawValue !== undefined && rawValue !== null ? String(rawValue).trim() : "";
  const hasValue = value !== "";

  if (!isEditing && !hasValue) return null;

  const isLinkField = field === "github" || field === "linkedin";

  const openLink = async () => {
    if (!hasValue) return;

    let url = value;
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      url = "https://" + url;
    }

    try {
      await Linking.openURL(url);
    } catch (error) {
      console.log("Could not open link:", error);
      Alert.alert("Error", "Could not open link.");
    }
  };

  return (
    <View style={styles.fieldContainer}>
      <Text style={[styles.smallLabel, { color: colors.subtext }]}>
        {label}
      </Text>

      {isEditing && field !== "points" ? (
        <TextInput
          value={String(profile?.[field] ?? "")}
          onChangeText={(text) => setProfile({ ...profile, [field]: text })}
          placeholder={label}
          placeholderTextColor={colors.subtext}
          style={[
            styles.fieldBox,
            styles.fieldValue,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              color: colors.text,
            },
          ]}
          multiline={field === "bio"}
        />
      ) : !isEditing && isLinkField ? (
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
            {hasValue ? value : label}
          </Text>
        </View>
      )}
    </View>
  );
};

export default function ProfileScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [image, setImage] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [myPosts, setMyPosts] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activePostId, setActivePostId] = useState(null);
  const [profile, setProfile] = useState({
    name: "",
    github: "",
    linkedin: "",
    bio: "",
    profilePictureUrl: "",
  });

   const {
    likedPosts,
    commentsByPost,
    isCommentsVisible,
    commentText,
    setCommentText,
    activeCommentPost,
    toggleLike,
    sharePost,
    openComments,
    closeComments,
    addComment,
    loadLikes,
    loadComments,
  } = PostInteractions(profile.name);
  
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

  //Load current user's posts
   const loadMyPosts = async () => {
    try {
      const storedPosts = await AsyncStorage.getItem("posts");
      const allPosts = storedPosts ? JSON.parse(storedPosts) : [];
      const filteredPosts = allPosts.filter((post) => post.userId === auth.currentUser?.uid);
      setMyPosts(filteredPosts);
    } catch (error) {
      console.log("Error loading my posts:", error);
    }
  };

  useFocusEffect(
  useCallback(() => {
    loadMyPosts();
    loadLikes();
    loadComments();
  }, [loadLikes, loadComments])
  );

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
    if (!result.canceled) setImage(result.assets[0]);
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
    if (!result.canceled) setImage(result.assets[0]);
  };

  // function to update profile information in firebase
  const saveProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // exit edit mode immediately
      setIsEditing(false);

      const docRef = doc(db, "users", user.uid);

      let updatedProfile = { ...profile };

      if (image?.uri) {
        const uploadedUrl = await uploadProfilePicture(image, user.uid);
        updatedProfile.profilePictureUrl = uploadedUrl;
      }

      await setDoc(
        docRef,
        {
          ...updatedProfile,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setProfile(updatedProfile);
      setImage(null);

      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
        console.log("Error saving profile:", error);
        setIsEditing(true);
        console.log("Error saving profile:", error);

      // if save failed, put them back into edit mode
      setIsEditing(true);
      Alert.alert("Error", "Could not save profile.");
    }
};
const uploadProfilePicture = async (asset, userId) => {
  const response = await fetch(asset.uri);
  const blob = await response.blob();

  const uploadRes = await fetch("https://collect-worker.collect-media.workers.dev/upload", {
    method: "POST",
    headers: {
      "Content-Type": asset.mimeType || "image/jpeg",
      "x-user-id": userId,
      "x-upload-type": "profile-picture",
    },
    body: blob,
  });

  if (!uploadRes.ok) {
    throw new Error("Failed to upload profile picture");
  }

  const data = await uploadRes.json();
  return data.mediaUrl;
};

  //delete post function
  const deletePost = async (id) => {
  try {
    const storedPosts = await AsyncStorage.getItem("posts");
    const allPosts = storedPosts ? JSON.parse(storedPosts) : [];
    const updatedPosts = allPosts.filter((post) => post.id !== id);

    await AsyncStorage.setItem("posts", JSON.stringify(updatedPosts));
    setMyPosts(updatedPosts.filter((post) => post.userId === auth.currentUser?.uid));
    setMenuVisible(false);
  } catch (error) {
    console.log("Error deleting post:", error);
    Alert.alert("Error", "Could not delete post.");
  }
};

const handleEditPress = () => {
  console.log("Edit button pressed");
  if (isEditing) {
    saveProfile();
  } else {
    setIsEditing(true);
  }
};

 const renderHeader = () => (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.imageContainer}>
        <View style={styles.imageWrapper}>
             <Image
              source={
                image?.uri
                  ? { uri: image.uri }
                  : profile.profilePictureUrl
                  ? { uri: profile.profilePictureUrl }
                  : { uri: "https://placedog.net/500/500" }
              }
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
        colors={colors}
      />

      <ProfileField
        label="GitHub"
        field="github"
        profile={profile}
        setProfile={setProfile}
        isEditing={isEditing}
        colors={colors}
      />

      <ProfileField
        label="LinkedIn"
        field="linkedin"
        profile={profile}
        setProfile={setProfile}
        isEditing={isEditing}
        colors={colors}
      />

      <ProfileField
        label="Bio"
        field="bio"
        profile={profile}
        setProfile={setProfile}
        isEditing={isEditing}
        colors={colors}
      />

      <ProfileField
        label="Your points"
        field="points"
        profile={profile}
        setProfile={setProfile}
        isEditing={isEditing}
        colors={colors}
      />


      <TouchableOpacity
        style={[styles.bottomEditButton, { backgroundColor: colors.text }]}
        onPress={handleEditPress}
      >

        <Text style={[styles.bottomEditText, { color: colors.background }]}>
          {isEditing ? "Save Profile" : "Edit Profile"}
        </Text>
      </TouchableOpacity>

      <Text style={[styles.sectionHeading, { color: colors.text }]}>My Posts</Text>

      {myPosts.length === 0 && (
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          You haven't posted any projects yet.
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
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

      <FlatList
        data={myPosts}
        keyExtractor={(item) => item.id}
        extraData={{isEditing, profile, image }}
        ListHeaderComponent={renderHeader()}
        renderItem={({ item }) => (
          <ProjectCard
            item={item}
            colors={colors}
            onPress={() => setSelectedProject(item)}
            onUserPress={null}
            showActions={true}
            liked={!!likedPosts[item.id]}
            onLike={() => toggleLike(item.id)}
            onShare={() => sharePost(item)}
            onComment={() => openComments(item)}
            showMenu={true}
            onMenuPress={() => {
              setActivePostId(item.id);
              setMenuVisible(true);
            }}
            disableAutoPlay={!!selectedProject}
          />
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />


      <Modal transparent={true} visible={menuVisible} animationType="fade">
        <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
          <View style={styles.menuOverlay}>
            <View style={[styles.menuBox, { backgroundColor: colors.card }]}>
              <TouchableOpacity
                style={styles.menuAction}
                onPress={() => deletePost(activePostId)}
              >
                <Text style={styles.menuDeleteText}>Delete Post</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuAction}
                onPress={() => setMenuVisible(false)}
              >
                <Text style={[styles.menuCancelText, { color: colors.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <ProjectDetailModal
        visible={!!selectedProject}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        colors={colors}
      />

      <CommentsModal
        visible={isCommentsVisible}
        onClose={closeComments}
        comments={commentsByPost[activeCommentPost?.id] ?? []}
        commentText={commentText}
        setCommentText={setCommentText}
        onSubmit={addComment}
        colors={colors}
      />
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
  emptyText: {
    fontSize: 15,
    marginBottom: 10,
  },
  sectionHeading: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 10,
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
  menuOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuBox: {
    padding: 20,
    borderRadius: 15,
    width: 200,
  },
  menuAction: {
    padding: 10,
  },
  menuDeleteText: {
    color: "red",
    fontWeight: "bold",
    textAlign: "center",
  },
  menuCancelText: {
    textAlign: "center",
  },
  linkText: {
    fontSize: 16,
    textDecorationLine: "underline",
  },
});
