import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../App";
import { auth, db } from "../../firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useFocusEffect } from "@react-navigation/native";

import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

export default function SearchScreen({ route, navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { posts } = route.params;

  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentUserName, setCurrentUserName] = useState("");

  // 🔥 Post interactions hook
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

  // ✅ Load current user name
  React.useEffect(() => {
    const loadCurrentUserName = async () => {
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setCurrentUserName(userSnap.data().name);
        }
      } catch (error) {
        console.log("Error loading current user name:", error);
      }
    };

    loadCurrentUserName();
  }, []);

  // ✅ Reload likes/comments when screen opens
  useFocusEffect(
    React.useCallback(() => {
      loadLikes();
      loadComments();
    }, [loadLikes, loadComments])
  );

  // 🔍 Filter logic
  const filteredPosts = posts.filter((post) => {
    const text = query.toLowerCase();

    return (
      post.description?.toLowerCase().includes(text) ||
      post.user?.toLowerCase().includes(text) ||
      post.location?.toLowerCase().includes(text) ||
      post.languages?.join(" ").toLowerCase().includes(text)
    );
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>

      {/* Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Ionicons name="menu-outline" size={30} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Search
        </Text>

        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons
            name={isDarkMode ? "sunny" : "moon"}
            size={24}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Search Input */}
      <TextInput
        placeholder="Search projects..."
        placeholderTextColor={colors.subtext}
        style={[
          styles.searchInput,
          { backgroundColor: colors.inputBg, color: colors.text },
        ]}
        value={query}
        onChangeText={setQuery}
      />

      {/* Results */}
      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            item={item}
            colors={colors}

            // ✅ CLICKABLE POST
            onPress={() => setSelectedProject(item)}

            // ✅ ENABLE ACTIONS
            showActions={true}

            liked={!!likedPosts[item.id]}
            onLike={() => toggleLike(item.id)}
            onShare={() => sharePost(item)}
            onComment={() => openComments(item)}

            // optional (keeps behavior consistent)
            disableAutoPlay={!!selectedProject}
          />
        )}
        ListEmptyComponent={
          <Text
            style={{
              color: colors.subtext,
              textAlign: "center",
              marginTop: 40,
            }}
          >
            No results found
          </Text>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      />

      {/* 🔥 Project Modal */}
      <ProjectDetailModal
        visible={!!selectedProject}
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        colors={colors}
      />

      {/* 🔥 Comments Modal */}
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
  container: { flex: 1 },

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

  searchInput: {
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    margin: 15,
  },
});