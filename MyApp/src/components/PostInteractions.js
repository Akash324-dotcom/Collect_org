import { useEffect, useState } from "react";
import { Share, Alert } from "react-native";
import * as Linking from "expo-linking";
import { auth, db } from "../../firebaseConfig";
import {
  doc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";

export default function PostInteractions(currentUserName) {
  const [likedPosts, setLikedPosts] = useState({});
  const [commentsByPost, setCommentsByPost] = useState({});
  const [isCommentsVisible, setIsCommentsVisible] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [activeCommentPost, setActiveCommentPost] = useState(null);

  const currentUserId = auth.currentUser?.uid;

  // Function to toggle like button
  const toggleLike = async (postId) => {
    try {
      if (!currentUserId) return;

      const postRef = doc(db, "posts", postId);
      const postSnap = await getDoc(postRef);

      if (!postSnap.exists()) return;

      const postData = postSnap.data();
      const likes = postData.likes || [];

      const hasLiked = likes.includes(currentUserId);

      if (hasLiked) {
        await updateDoc(postRef, {
          likes: arrayRemove(currentUserId),
        });
      } else {
        await updateDoc(postRef, {
          likes: arrayUnion(currentUserId),
        });
      }

      setLikedPosts((prev) => ({
        ...prev,
        [postId]: !hasLiked,
      }));
    } catch (error) {
      console.log("Error toggling like:", error);
    }
  };

  const isPostLiked = (post) => {
    if (!currentUserId) return false;
    return post.likes?.includes(currentUserId);
  };

  const getLikeCount = (post) => {
    return post.likes?.length || 0;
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
  const openComments = async (post) => {
    try {
      const postRef = doc(db, "posts", post.id);
      const snap = await getDoc(postRef);

      const comments = snap.data()?.comments || [];

      setCommentsByPost((prev) => ({
        ...prev,
        [post.id]: comments,
      }));

      setActiveCommentPost(post);
      setIsCommentsVisible(true);
    } catch (error) {
      console.log("Error loading comments:", error);
    }
  };

  // Function to close comments modal
  const closeComments = () => {
    setIsCommentsVisible(false);
    setActiveCommentPost(null);
    setCommentText("");
  };

   // Function to add comment on post
  const addComment = async () => {
    if (!activeCommentPost || !currentUserId) return;

    const text = commentText.trim();
    if (!text) return;

    try {
      const postRef = doc(db, "posts", activeCommentPost.id);

      const displayName = currentUserName || auth.currentUser?.displayName || "User";

      const newComment = {
        id: `comm-${Date.now()}-${currentUserId}`,
        userId: currentUserId,
        userName: displayName,
        text: text,
        time: new Date().toISOString(),
      };

      await updateDoc(postRef, {
        comments: arrayUnion(newComment),
      });

      
      setCommentText("");
    } catch (error) {
      console.log("Error adding comment:", error);
    }
  };

  return {
    likedPosts,
    isPostLiked,
    getLikeCount,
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
  };
}
