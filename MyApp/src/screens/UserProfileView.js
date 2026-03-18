import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Linking,
  FlatList,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useTheme } from "../../App";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

const ProfileField = ({ label, value, colors, isLink }) => {
  const safeValue =
    value !== undefined && value !== null ? String(value).trim() : "";

  if (!safeValue) return null;

  const openLink = async () => {
    let url = safeValue;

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

      {isLink ? (
        <TouchableOpacity
          onPress={openLink}
          style={[
            styles.fieldBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {safeValue}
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
            {safeValue}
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

  const [userPosts, setUserPosts] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentUserName, setCurrentUserName] = useState("");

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
  } = PostInteractions(currentUserName);

  const fetchProfile = useCallback(async () => {
    if (!userId) return;

    try {
      const docRef = doc(db, "users", userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();

        setProfile({
          name: data.name || userName || "User",
          github: data.github || "",
          linkedin: data.linkedin || "",
          bio: data.bio || "",
          points: data.points || "",
        });
      } else {
        setProfile({
          name: userName || "User",
          github: "",
          linkedin: "",
          bio: "",
          points: "",
        });
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
    }
  }, [userId, userName]);

  const fetchCurrentUserName = useCallback(async () => {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const userRef = doc(db, "users", currentUser.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      setCurrentUserName(userSnap.data().name || "");
    }
  } catch (error) {
    console.log("Error fetching current user name:", error);
  }
}, []);

  const loadUserPosts = useCallback(async () => {
    try {
      const storedPosts = await AsyncStorage.getItem("posts");
      const allPosts = storedPosts ? JSON.parse(storedPosts) : [];
      const filteredPosts = allPosts.filter((post) => post.userId === userId);
      setUserPosts(filteredPosts);
    } catch (error) {
      console.log("Error loading user posts:", error);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
    fetchCurrentUserName();
  }, [fetchProfile, fetchCurrentUserName]);

  useFocusEffect(
    useCallback(() => {
      fetchProfile();
      fetchCurrentUserName();
      loadUserPosts();
      loadLikes();
      loadComments();
    }, [fetchProfile, fetchCurrentUserName, loadUserPosts, loadLikes, loadComments])
  );

  const renderHeader = () => (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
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

      <ProfileField label="Bio" value={profile.bio} colors={colors} />

      <ProfileField
        label="Points"
        value={profile.points}
        colors={colors}
      />

      <Text style={[styles.sectionHeading, { color: colors.text }]}>
        Projects
      </Text>

      {userPosts.length === 0 && (
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
           {`${profile?.name || userName || "User"} hasn't posted any projects yet.`}
        </Text>
      )}
    </View>
  );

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

      <FlatList
        data={userPosts}
        keyExtractor={(item) => item.id}
        extraData={{ profile, userPosts, selectedProject }}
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
            showMenu={false}
            disableAutoPlay={!!selectedProject}
          />
        )}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />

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
  linkText: {
    fontSize: 16,
    textDecorationLine: "underline",
  },
  sectionHeading: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 10,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 15,
    marginBottom: 10,
  },
});