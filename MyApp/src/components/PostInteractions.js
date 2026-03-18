import { useEffect, useState } from "react";
import { Share, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";

export default function PostInteractions(currentUserName) {
  const [likedPosts, setLikedPosts] = useState({});
  const [commentsByPost, setCommentsByPost] = useState({});
  const [isCommentsVisible, setIsCommentsVisible] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [activeCommentPost, setActiveCommentPost] = useState(null);

  useEffect(() => {
    loadLikes();
    loadComments();
  }, []);

   const loadLikes = async () => {
    try {
      const storedLikes = await AsyncStorage.getItem("likes");
      if (storedLikes) {
        setLikedPosts(JSON.parse(storedLikes));
      } else {
        setLikedPosts({});
      }
    } catch (error) {
      console.log("Error loading likes:", error);
    }
  };

  const saveLikes = async (likes) => {
    try {
      await AsyncStorage.setItem("likes", JSON.stringify(likes));
    } catch (error) {
      console.log("Error saving likes:", error);
    }
  };

  // Function to toggle like button
  const toggleLike = async (id) => {
    const updatedLikes = {
      ...likedPosts,
      [id]: !likedPosts[id],
    };
    setLikedPosts(updatedLikes);
    await saveLikes(updatedLikes);
  };

  const loadComments = async () => {
    try {
      const storedComments = await AsyncStorage.getItem("comments");
      if (storedComments) {
        setCommentsByPost(JSON.parse(storedComments));
      } else {
        setCommentsByPost({});
      }
    } catch (error) {
      console.log("Error loading comments:", error);
    }
  };

  const saveComments = async (comments) => {
    try {
      await AsyncStorage.setItem("comments", JSON.stringify(comments));
    } catch (error) {
      console.log("Error saving comments:", error);
    }
  };

  // Function to share post
  const sharePost = async (post) => {
    try {
      const deepLink = Linking.createURL(`post/${post.id}`);

      await Share.share({
        message:
          `Check out this project on Collect.\n\n` +
          `${post.description}\n\n` +
          `Open in app:\n${deepLink}`,
      });
    } catch (error) {
      Alert.alert("Error", "Could not share this post.");
    }
  };

  // Function to open comments modal
  const openComments = (post) => {
    setActiveCommentPost(post);
    setIsCommentsVisible(true);
  };

  // Function to close comments modal
  const closeComments = () => {
    setIsCommentsVisible(false);
    setActiveCommentPost(null);
    setCommentText("");
  };

   // Function to add comment on post
  const addComment = async () => {
    if (!activeCommentPost) return;

    const text = commentText.trim();
    if (!text) return;

    const newComment = {
      id: Date.now().toString(),
      user: currentUserName || "User",
      text,
      time: new Date().toLocaleString(),
    };

    const updatedComments = {
      ...commentsByPost,
      [activeCommentPost.id]: [
        newComment,
        ...(commentsByPost[activeCommentPost.id] ?? []),
      ],
    };

    setCommentsByPost(updatedComments);
    await saveComments(updatedComments);
    setCommentText("");
  };

  return {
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
  };
}
