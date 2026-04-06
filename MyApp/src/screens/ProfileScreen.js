import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
  TextInput,
  Alert,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Video } from "expo-av";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { updateProfile } from "firebase/auth";
import { uploadMediaToR2 } from "../services/mediaUpload";

import { auth, db } from "../../firebaseConfig";
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { useTheme } from "../../App";
import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";


const { width } = Dimensions.get("window");

export default function ProfileScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [myPosts, setMyPosts] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [viewMode, setViewMode] = useState("grid");

  // PROFILE STATE
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    github: "",
    linkedin: "",
    bio: "",
  });
  const [image, setImage] = useState(null);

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
    isPostLiked,
  } = PostInteractions(profile.name || auth.currentUser?.displayName || "User");

  // FETCH PROFILE
  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const ref = doc(db, "users", user.uid);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data();
        setProfile(data);
        if (data.profileImage) {
          setImage(data.profileImage);
        }
      }
    };

    fetchProfile();
  }, []);

  // FETCH POSTS
  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "posts"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const posts = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          user: data.userName,
          userId: data.userId,
          description: data.description,
          videoUri: data.videoUrl,
          photos: data.photos || [],
          likes: data.likes || [],
          comments: data.comments || [],
        };
      });
      setMyPosts(posts);
    });

    return () => unsub();
  }, []);

  // SAVE PROFILE
  const saveProfile = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      setIsEditing(false);

      await setDoc(
        doc(db, "users", user.uid),
        { ...profile, updatedAt: serverTimestamp() },
        { merge: true }
      );

      Alert.alert("Profile updated!");
    } catch {
      setIsEditing(true);
    }
  };

  const handleEditPress = () => {
    isEditing ? saveProfile() : setIsEditing(true);
  };

  // IMAGE PICKER
  const openImageOptions = () => {
    Alert.alert("Profile Picture", "Choose", [
      { text: "Camera", onPress: takePhoto },
      { text: "Gallery", onPress: pickImage },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  // New helper to handle the R2 upload logic
  const handleImageUpload = async (uri) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      // 1. Upload to R2 via your Worker
      const uploadResult = await uploadMediaToR2({
        fileUri: uri,
        userId: user.uid,
        mimeType: "image/jpeg",
      });

      const newPhotoUrl = uploadResult.mediaUrl;

      // 2. Update Firestore 'users' document so it persists
      await setDoc(
        doc(db, "users", user.uid),
        { profileImage: newPhotoUrl },
        { merge: true }
      );

      // 3. Update Firebase Auth Profile (allows current session access)
      await updateProfile(user, { photoURL: newPhotoUrl });

      setImage(newPhotoUrl);
      Alert.alert("Success", "Profile picture updated!");
    } catch (error) {
      console.error("Upload Error:", error);
      Alert.alert("Error", "Failed to upload image to storage.");
    }
  };

  const takePhoto = async () => {
    const res = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled) handleImageUpload(res.assets[0].uri);
  };

  const pickImage = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled) handleImageUpload(res.assets[0].uri);
  };

  // LINK HANDLER
  const openLink = async (url) => {
    if (!url) return;
    let final = url.startsWith("http") ? url : `https://${url}`;
    try {
      await Linking.openURL(final);
    } catch {
      Alert.alert("Invalid link");
    }
  };

  // RENDER GRID
  const renderGrid = ({ item }) => (
    <TouchableOpacity onPress={() => setSelectedProject(item)}>
      <Video
        source={{ uri: item.videoUri }}
        style={styles.gridVideo}
        resizeMode="cover"
        isMuted
      />
    </TouchableOpacity>
  );

  // RENDER SHOWCASE
  const renderShowcase = ({ item }) => (
    <ProjectCard
      item={item}
      colors={colors}
      onPress={() => setSelectedProject(item)}
      showActions={true}
      liked={isPostLiked(item) || !!likedPosts[item.id]}
      onLike={() => toggleLike(item.id)}
      likeCount={item.likes?.length || 0}
      onShare={() => sharePost(item)}
      onComment={() => openComments(item)}
    />
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>

      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Ionicons name="menu" size={26} color={colors.text} />
        </TouchableOpacity>

        <Text style={{ color: colors.text, fontWeight: "bold" }}>
          Profile
        </Text>

        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons
            name={isDarkMode ? "sunny" : "moon"}
            size={22}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* PROFILE SECTION */}
      <View style={styles.profileSection}>

        {/* IMAGE */}
        <TouchableOpacity onPress={openImageOptions}>
          <View style={[styles.avatarGlow, { shadowColor: colors.primary }]}>
            <Image
              source={
                image
                  ? { uri: image }
                  : { uri: "https://placedog.net/500/500" }
              }
              style={styles.avatar}
            />
          </View>
        </TouchableOpacity>

        {/* NAME */}
        {isEditing ? (
          <TextInput
            value={profile.name}
            onChangeText={(t) => setProfile({ ...profile, name: t })}
            style={[styles.input, themedInput(colors)]}
            placeholder="Name"
            placeholderTextColor={colors.subtext}
          />
        ) : (
          <Text style={[styles.name, { color: colors.text }]}>
            {profile.name || "Your Name"}
          </Text>
        )}

        {/* BIO */}
        {isEditing ? (
          <TextInput
            value={profile.bio}
            onChangeText={(t) => setProfile({ ...profile, bio: t })}
            style={[styles.input, themedInput(colors)]}
            placeholder="Tell us about yourself..."
            placeholderTextColor={colors.subtext}
            multiline
          />
        ) : profile.bio ? (
          <Text style={{ color: colors.subtext }}>{profile.bio}</Text>
        ) : null}

        {/* GITHUB */}
        {isEditing ? (
          <TextInput
            value={profile.github}
            onChangeText={(t) => setProfile({ ...profile, github: t })}
            style={[styles.input, themedInput(colors)]}
            placeholder="GitHub URL"
            placeholderTextColor={colors.subtext}
          />
        ) : profile.github ? (
          <TouchableOpacity onPress={() => openLink(profile.github)}>
            <Text style={styles.linkText}>GitHub</Text>
          </TouchableOpacity>
        ) : null}

        {/* LINKEDIN */}
        {isEditing ? (
          <TextInput
            value={profile.linkedin}
            onChangeText={(t) => setProfile({ ...profile, linkedin: t })}
            style={[styles.input, themedInput(colors)]}
            placeholder="LinkedIn URL"
            placeholderTextColor={colors.subtext}
          />
        ) : profile.linkedin ? (
          <TouchableOpacity onPress={() => openLink(profile.linkedin)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
            <Ionicons name="logo-linkedin" size={18} color={colors.primary} />
            <Text style={styles.linkText}>LinkedIn</Text>
          </TouchableOpacity>
        ) : null}

        {/* EDIT BUTTON */}
        <TouchableOpacity
          onPress={handleEditPress}
          style={[styles.editBtn, { backgroundColor: colors.primary }]}
        >
          <Text style={{ color: "#fff", fontWeight: "bold" }}>
            {isEditing ? "Save Profile" : "Edit Profile"}
          </Text>
        </TouchableOpacity>

        {/* STATS */}
        <Text style={{ color: colors.text, marginTop: 10 }}>
          {myPosts.length} Posts
        </Text>
      </View>

      {/* TOGGLE */}
      <View style={styles.toggle}>
        <TouchableOpacity onPress={() => setViewMode("grid")}>
          <Ionicons name="grid" size={24} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setViewMode("showcase")}>
          <Ionicons name="play" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* POSTS */}
      {viewMode === "grid" ? (
        <FlatList
          key="grid"
          data={myPosts}
          renderItem={renderGrid}
          numColumns={2}
          keyExtractor={(i) => i.id}
        />
      ) : (
        <FlatList
          key="showcase"
          data={myPosts}
          renderItem={renderShowcase}
          keyExtractor={(i) => i.id}
        />
      )}

      <ProjectDetailModal
        visible={!!selectedProject}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        colors={colors}
      />

      <CommentsModal
        visible={isCommentsVisible}
        onClose={closeComments}
        comments={myPosts.find((p) => p.id === activeCommentPost?.id)?.comments ?? []}
        commentText={commentText}
        setCommentText={setCommentText}
        onSubmit={addComment}
        colors={colors}
      />
    </SafeAreaView>
  );
}

const themedInput = (colors) => ({
  backgroundColor: colors.card,
  color: colors.text,
  borderColor: colors.border || "rgba(255,255,255,0.2)",
});

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  profileSection: {
    alignItems: "center",
  },
  avatarGlow: {
    shadowOpacity: 0.6,
    shadowRadius: 20,
    elevation: 10,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    width: "80%",
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },
  editBtn: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
  },
  toggle: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 40,
    marginVertical: 10,
  },
  gridVideo: {
    width: width / 2 - 10,
    height: 200,
    margin: 5,
    borderRadius: 10,
  },
  linkText: {
    color: "#6366f1",
    marginTop: 5,
    fontWeight: "600",
  },
});