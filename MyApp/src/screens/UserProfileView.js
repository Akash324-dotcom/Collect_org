import React, { useEffect, useState } from "react";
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
import { useTheme } from "../../App";
import { doc, getDoc, collection, query, where, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebaseConfig";

import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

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
    isPostLiked,
  } = PostInteractions(currentUserName);

  // 🔥 FETCH PROFILE
  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      try {
        const ref = doc(db, "users", userId);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          const data = snap.data();
          setProfile({
            name: data.name || userName || "User",
            github: data.github || "",
            linkedin: data.linkedin || "",
            bio: data.bio || "",
            points: data.points || "",
          });
        }
      } catch (e) {
        console.log(e);
      }
    };

    fetchProfile();
  }, [userId]);

  // 🔥 FETCH POSTS (FIRESTORE)
  useEffect(() => {
    if (!userId) return;

    const q = query(
      collection(db, "posts"),
      where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const posts = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          user: data.userName,
          userId: data.userId,
          description: data.description,
          videoUri: data.videoUrl,
          photos: data.photos || [],
          likes: data.likes || [],
          comments: data.comments || [],
        };
      });

      setUserPosts(posts);
    });

    return () => unsubscribe();
  }, [userId]);

  // 🔥 FETCH CURRENT USER NAME (for interactions)
  useEffect(() => {
    const fetchCurrentUser = async () => {
      const current = auth.currentUser;
      if (!current) return;

      const snap = await getDoc(doc(db, "users", current.uid));
      if (snap.exists()) {
        setCurrentUserName(snap.data().name || "");
      }
    };

    fetchCurrentUser();
  }, []);

  // 🔗 LINK HANDLER
  const openLink = async (url) => {
    let final = url.startsWith("http") ? url : `https://${url}`;
    try {
      await Linking.openURL(final);
    } catch {
      Alert.alert("Invalid link");
    }
  };

  // 🎯 CLEAN LABEL
  const getLabel = (url) => {
    if (url.includes("github")) return "GitHub";
    if (url.includes("linkedin")) return "LinkedIn";
    return "Website";
  };

  // 🔥 PROFILE HEADER
  const renderHeader = () => (
    <View style={[styles.container, { backgroundColor: colors.background }]}>

      {/* IMAGE */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: "https://placedog.net/500/500" }}
          style={styles.profileImage}
        />
      </View>

      {/* NAME */}
      <Text style={[styles.name, { color: colors.text }]}>
        {profile.name}
      </Text>

      {/* BIO */}
      {profile.bio ? (
        <Text style={{ color: colors.subtext, marginTop: 5 }}>
          {profile.bio}
        </Text>
      ) : null}

      {/* GITHUB */}
      {profile.github ? (
        <TouchableOpacity
          onPress={() => openLink(profile.github)}
          style={styles.linkRow}
        >
          <Ionicons name="logo-github" size={18} color={colors.primary} />
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {getLabel(profile.github)}
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* LINKEDIN */}
      {profile.linkedin ? (
        <TouchableOpacity
          onPress={() => openLink(profile.linkedin)}
          style={styles.linkRow}
        >
          <Ionicons name="logo-linkedin" size={18} color={colors.primary} />
          <Text style={[styles.linkText, { color: colors.primary }]}>
            {getLabel(profile.linkedin)}
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* POSTS HEADER */}
      <Text style={[styles.sectionHeading, { color: colors.text }]}>
        Projects
      </Text>

      {userPosts.length === 0 && (
        <Text style={{ color: colors.subtext }}>
          No projects yet
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>

      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>

        <Text style={{ color: colors.text, fontWeight: "bold" }}>
          {profile.name}'s Profile
        </Text>

        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons
            name={isDarkMode ? "sunny" : "moon"}
            size={22}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* POSTS */}
      <FlatList
        data={userPosts}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        renderItem={({ item }) => (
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
            disableAutoPlay={!!selectedProject}
          />
        )}
      />

      {/* MODALS */}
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  container: {
    padding: 20,
    alignItems: "center",
  },
  imageContainer: {
    marginVertical: 20,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  name: {
    fontSize: 20,
    fontWeight: "bold",
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  linkText: {
    fontSize: 15,
    fontWeight: "600",
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 20,
  },
});