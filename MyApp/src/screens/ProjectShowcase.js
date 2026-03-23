import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Alert,
  TouchableOpacity,
  Modal,
  Dimensions,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from "../../firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

// 1. Animation Imports
import Animated, { 
  FadeInDown, 
  Layout, 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring 
} from 'react-native-reanimated';

import { useTheme } from '../../App'; 
import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

const { height } = Dimensions.get('window');

const INITIAL_POSTS = [
  {
    id: '1',
    user: 'Akash Maity',
    userId: 'H9zyLEz5hmXE33w2TdC3rTSYAAH3',
    videoUri: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4',
    description: 'Building a bridge between AI and students. This assistant handles scheduling, notes, and n8n workflows seamlessly.',
    languages: ['TypeScript', 'Python', 'Node.js'],
    location: 'Dalhousie University',
  },
];

export default function Project_Showcase({ navigation, route }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();

  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isPostModalVisible, setIsPostModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [activePostId, setActivePostId] = useState(null);

  const [description, setDescription] = useState('');
  const [techStack, setTechStack] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [currentUserName, setCurrentUserName] = useState("");

  // FAB Animation Logic
  const fabScale = useSharedValue(0);
  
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

  useEffect(() => {
    const loadCurrentUserName = async () => {
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          setCurrentUserName(userSnap.data().name);
        }
      } catch (error) {
        console.log("Error loading user name:", error);
      }
    };
    loadCurrentUserName();
    // Pop the FAB in
    fabScale.value = withSpring(1, { friction: 4 });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPosts();
      loadLikes();
      loadComments();
    }, [])
  );

  const loadPosts = async () => {
    try {
      const storedPosts = await AsyncStorage.getItem("posts");
      setPosts(storedPosts ? JSON.parse(storedPosts) : INITIAL_POSTS);
    } catch (error) { console.log("Error loading posts"); }
  };

  const savePosts = async (newPosts) => {
    try { await AsyncStorage.setItem("posts", JSON.stringify(newPosts)); } 
    catch (error) { console.log("Error saving posts"); }
  };

  const handleAddNewPost = async () => {
    if (!selectedVideo || !description) {
      Alert.alert("Missing Info", "A demo video and description are required.");
      return;
    }

    const newProject = {
      id: Date.now().toString(),
      user: currentUserName,
      userId: auth.currentUser?.uid,
      location: 'Halifax, NS',
      videoUri: selectedVideo,
      photos: selectedPhotos,
      description: description,
      languages: techStack.split(',').map(s => s.trim()),
      timestamp: new Date().toISOString(),
    };

    const updatedPosts = [newProject, ...posts];
    setPosts(updatedPosts);
    await savePosts(updatedPosts);

    setSelectedVideo(null);
    setSelectedPhotos([]);
    setDescription('');
    setTechStack('');
    setIsPostModalVisible(false);
  };

  const deletePost = async (id) => {
    const updatedPosts = posts.filter(post => post.id !== id);
    setPosts(updatedPosts);
    await savePosts(updatedPosts);
    setMenuVisible(false);
  };

  const animatedFabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }]
  }));

  const renderItem = ({ item, index }) => (
    // 2. Animated Entry for each Card
    <Animated.View 
      entering={FadeInDown.delay(index * 100).springify()} 
      layout={Layout.springify()}
    >
      <ProjectCard
        item={item}
        colors={colors}
        onPress={() => setSelectedProject(item)}
        onUserPress={() => {
          const tappedUserId = item.userId;
          if (auth.currentUser?.uid === tappedUserId) {
            navigation.navigate("My Profile");
          } else {
            navigation.navigate("UserProfileView", {
              userId: tappedUserId,
              userName: item.user,
            });
          }
        }}
        showActions={true}
        liked={!!likedPosts[item.id]}
        onLike={() => toggleLike(item.id)}
        onShare={() => sharePost(item)}
        onComment={() => openComments(item)}
        showMenu={auth.currentUser?.uid === item.userId}
        onMenuPress={() => {
          setActivePostId(item.id);
          setMenuVisible(true);
        }}
        disableAutoPlay={!!selectedProject || isPostModalVisible}
      />
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.headerBtn}>
          <Ionicons name="menu-outline" size={30} color={colors.text} />
        </TouchableOpacity>

        <Svg width="120" height="40" viewBox="0 0 550 130">
          {/* Logo Paths omitted for brevity - Keep yours exactly as they were */}
          <Path fill={colors.text} d="M8.4,71.43c0-24.46,19.43-43.37,44.15-43.37..." />
          <Rect fill={colors.text} x="179.88" y="13.52" width="22.2" height="99.61" rx="3.55" />
        </Svg>

        <TouchableOpacity onPress={toggleTheme} style={styles.headerBtn}>
          <Ionicons name={isDarkMode ? "sunny" : "moon"} size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={posts} 
        renderItem={renderItem}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }}
        showsVerticalScrollIndicator={false}
      />

      {/* 3. Animated FAB */}
      <Animated.View style={[styles.fabContainer, animatedFabStyle]}>
        <TouchableOpacity 
            style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]} 
            onPress={() => setIsPostModalVisible(true)}
        >
          <Ionicons name="add" size={32} color="white" />
        </TouchableOpacity>
      </Animated.View>

<<<<<<< HEAD
      {/* Modals remain the same logic-wise */}
=======
      {/* Search button */}
      <TouchableOpacity 
        style={[
          styles.searchFab, 
          { backgroundColor: colors.accent, shadowColor: colors.accent }
        ]} 
        onPress={() => navigation.navigate("Search", { posts })}
      >
        <Ionicons name="search" size={26} color="white" />
      </TouchableOpacity>

>>>>>>> eaf3902c752d2836e6c9100d6d61feabaedfe865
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
      
      {/* Post Creation Modal - Logic remains same */}
      <Modal visible={isPostModalVisible} animationType="slide" transparent={true}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
          <View style={styles.glassOverlay}>
            <View style={[styles.modernForm, { backgroundColor: colors.card }]}>
                {/* Form Content */}
                <Text style={[styles.modalTitle, { color: colors.text }]}>Share Project</Text>
                {/* ... Rest of your inputs ... */}
                <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.primary }]} onPress={handleAddNewPost}>
                  <Text style={styles.primaryBtnText}>Publish Showcase</Text>
                </TouchableOpacity>
            </View>
<<<<<<< Updated upstream

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={[styles.videoHeading, { color: colors.text}]}>Select your Demo Video</Text>
              <View style={styles.mediaRow}>
                <TouchableOpacity style={[styles.mediaBtn, { backgroundColor: colors.inputBg }]} onPress={recordVideo}>
                  <Ionicons name="camera" size={24} color={colors.primary} />
                  <Text style={[styles.mediaBtnText, { color: colors.text }]}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.mediaBtn, { backgroundColor: colors.inputBg }]} onPress={pickVideoFromLibrary}>
                  <Ionicons name="videocam" size={24} color={colors.primary} />
                  <Text style={[styles.mediaBtnText, { color: colors.text }]}>Library</Text>
                </TouchableOpacity>
              </View>

              {selectedVideo && (
                <View style={styles.modernPreview}>
                  <Video source={{ uri: selectedVideo }} style={{ flex: 1 }} resizeMode={ResizeMode.CONTAIN} />
                  <TouchableOpacity style={styles.removeMedia} onPress={() => setSelectedVideo(null)}>
                    <Ionicons name="trash" size={18} color="white" />
                  </TouchableOpacity>
                </View>
              )}

              <Text style={[styles.pictureHeading, { color: colors.text}]}>Select Pictures (Optional)</Text>

              <View style={styles.mediaRow}>
                <TouchableOpacity style={[styles.mediaBtn, { backgroundColor: colors.inputBg }]} onPress={pickPhotos}>
                    <Ionicons name="images" size={24} color={colors.primary} />
                    <Text style={[styles.mediaBtnText, { color: colors.text }]}>Add Photos</Text>
                </TouchableOpacity>
                </View>
                
                {selectedPhotos.length > 0 && (
                <ScrollView horizontal style={{ marginTop: 10 }}>
                    {selectedPhotos.map((uri, index) => (
                    <View key={index} style={styles.photoPreviewThumbnail}>
                        <Image source={{ uri }} style={styles.thumbnailImage} />
                        <TouchableOpacity 
                        style={styles.removePhotoBadge} 
                        onPress={() => setSelectedPhotos(selectedPhotos.filter((_, i) => i !== index))}
                        >
                        <Ionicons name="close-circle" size={20} color="red" />
                        </TouchableOpacity>
                    </View>
                    ))}
                </ScrollView>
                )}

              <TextInput 
                style={[styles.modernInput, { backgroundColor: colors.inputBg, color: colors.text }]} 
                placeholder="Tell us about your project..." 
                placeholderTextColor={colors.subtext}
                multiline 
                value={description} 
                onChangeText={setDescription} 
              />

              <TextInput 
                style={[styles.modernInput, { backgroundColor: colors.inputBg, color: colors.text }]} 
                placeholder="Stack (React, Firebase, etc.)" 
                placeholderTextColor={colors.subtext}
                value={techStack} 
                onChangeText={setTechStack} 
              />

              <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: colors.primary }]} onPress={handleAddNewPost}>
                <Text style={styles.primaryBtnText}>Publish Showcase</Text>
              </TouchableOpacity>
            </ScrollView>
=======
>>>>>>> Stashed changes
          </View>
        </KeyboardAvoidingView>
      </Modal>

      <StatusBar style={isDarkMode ? "light" : "dark"} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 0.5,
  },
  headerBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  fabContainer: { position: 'absolute', bottom: 40, right: 25 },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  searchFab: {
    position: 'absolute',
    bottom: 40,
    left: 25,
    width: 55,
    height: 55,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  glassOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modernForm: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, height: height * 0.8 },
<<<<<<< Updated upstream
  formTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 22, fontWeight: '800' },
  mediaRow: { flexDirection: 'row', gap: 15, marginBottom: 10 },
  mediaBtn: { flex: 1, height: 80, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  videoHeading: { marginBottom: 8, fontSize: 14, fontWeight: '600', marginTop: 10, },
  pictureHeading: { marginBottom: 8, fontSize: 14, fontWeight: '600', marginTop: 15, },
  pictureHeading: {color: "white", marginBottom: 5},
  mediaBtnText: { marginTop: 8, fontSize: 12, fontWeight: '600' },
  modernPreview: { height: 150, borderRadius: 18, overflow: 'hidden', marginTop: 15 },
  removeMedia: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255,0,0,0.8)', padding: 8, borderRadius: 10 },
  modernInput: { borderRadius: 18, padding: 18, marginTop: 15, fontSize: 16 },
=======
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
>>>>>>> Stashed changes
  primaryBtn: { height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  primaryBtnText: { color: 'white', fontSize: 17, fontWeight: '700' },
});