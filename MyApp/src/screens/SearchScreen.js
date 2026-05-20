import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../../App";
import { auth, db } from "../../firebaseConfig";
import { doc, getDoc, collection, onSnapshot } from "firebase/firestore";

import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

export default function SearchScreen({ navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState([]);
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

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "posts"), (snapshot) => {
      const fetchedPosts = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          user: data.userName,
          userId: data.userId,
          description: data.description,
          languages: data.techStack || [],
          videoUri: data.videoUrl,
          photos: data.photos || [],
          location: "Halifax, NS",
          likes: data.likes || [],
          comments: data.comments || []
        };
      });

      setPosts(fetchedPosts);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const snap = await getDoc(doc(db, "users", auth.currentUser.uid));
        if (snap.exists()) setCurrentUserName(snap.data().name);
      } catch (e) {
        console.log(e);
      }
    };

    loadUser();
  }, []);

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
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>

      {/* HEADER */}
      <View style={[styles.header, { backgroundColor: colors.card }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.text }]}>
          Search
        </Text>

        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons
            name={isDarkMode ? "sunny" : "moon"}
            size={22}
            color={colors.primary}
          />
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.searchContainer,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons name="search" size={18} color={colors.subtext} />

        <TextInput
          placeholder="Search projects, users, tech..."
          placeholderTextColor={colors.subtext}
          style={[styles.searchInput, { color: colors.text }]}
          value={query}
          onChangeText={setQuery}
        />

        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery("")}>
            <Ionicons name="close-circle" size={18} color={colors.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* RESULTS */}
      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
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
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 60 }}>
            <Ionicons name="search-outline" size={40} color={colors.subtext} />
            <Text style={{ color: colors.subtext, marginTop: 10 }}>
              No results found
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
});