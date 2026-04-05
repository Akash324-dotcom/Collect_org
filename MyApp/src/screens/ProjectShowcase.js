import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Alert,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Modal,
  Dimensions,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Video, ResizeMode } from 'expo-av';
import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from "expo-image-manipulator";
import { auth, db } from "../../firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { 
  collection, 
  addDoc, 
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  onSnapshot
} from "firebase/firestore";

import Animated, { 
  FadeInDown, 
  Layout, 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  useAnimatedScrollHandler
} from 'react-native-reanimated';

import { useTheme } from '../../App'; 
import ProjectCard from "../components/ProjectCard";
import ProjectDetailModal from "../components/ProjectDetailModal";
import CommentsModal from "../components/CommentsModal";
import PostInteractions from "../components/PostInteractions";

import {uploadMediaToR2, deleteMediaFromR2, extractKeyFromUrl} from "../services/mediaUpload";

const { height, width } = Dimensions.get('window');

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
  const [currentUserImage, setCurrentUserImage] = useState(null);


  // --- ANIMATION VALUES ---
  const fabScale = useSharedValue(0);
  const scrollY = useSharedValue(0);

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
  } = PostInteractions(currentUserName || auth.currentUser?.displayName || "User");

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const blob1Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -scrollY.value * 0.15 }, 
      { translateX: scrollY.value * 0.05 }
    ],
  }));

  const blob2Style = useAnimatedStyle(() => ({
    transform: [
      { translateY: -scrollY.value * 0.3 }, 
      { translateX: -scrollY.value * 0.1 }
    ],
  }));

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const userRef = doc(db, "users", auth.currentUser.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          setCurrentUserName(userData.name);
          // Correctly set the image from Firestore to your state
          setCurrentUserImage(userData.profileImage || null); 
        }
      } catch (error) {
        console.log("Error loading user data:", error);
      }
    };
    loadUserData();
    fabScale.value = withSpring(1, { damping: 12 });
  }, []);

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const fetchedPosts = await Promise.all(snapshot.docs.map(async (docSnap) => {
        const data = docSnap.data();
        
        let liveUserImage = data.userImage;

        try {
          const userRef = doc(db, "users", data.userId);
          const userSnap = await getDoc(userRef);
          
          if (userSnap.exists()) {
            liveUserImage = userSnap.data().profileImage || data.userImage;
          }
        } catch (error) {
          console.log("Error fetching live profile pic:", error);
        }

        return {
          id: docSnap.id,
          user: data.userName,
          userId: data.userId,
          userImage: liveUserImage, // This is now the live R2 link
          description: data.description,
          languages: data.techStack || [],
          videoUri: data.videoUrl,
          photos: data.photos || [],
          location: "Halifax, NS",
          timestamp: data.createdAt?.toDate()?.toISOString(),
          likes: data.likes || [],
          comments: data.comments || [],
        };
      }));
      
      setPosts(fetchedPosts);
    });

    return () => unsubscribe();
  }, []);

  const deletePost = async (id) => {
  
  const postToDelete = posts.find((p) => p.id === id);
  if (!postToDelete) return;

  Alert.alert(
    "Delete Post",
    "This will permanently remove the post. Continue?",
    [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const userId = auth.currentUser?.uid;
            const deleteRequests = [];

            //Queue the Video for deletion
            if (postToDelete.videoUri) {
              const videoKey = extractKeyFromUrl(postToDelete.videoUri);
              
              if (videoKey && postToDelete.videoUri.includes("http")) {
                deleteRequests.push(deleteMediaFromR2({ fileKey: videoKey, userId }));
              }
            }

            //Queue all Photos for deletion
            if (postToDelete.photos && postToDelete.photos.length > 0) {
              postToDelete.photos.forEach((photoUrl) => {
                const photoKey = extractKeyFromUrl(photoUrl);
                if (photoKey && photoUrl.includes("http")) {
                  deleteRequests.push(deleteMediaFromR2({ fileKey: photoKey, userId }));
                }
              });
            }

            //Run all R2 deletions in parallel
            if (deleteRequests.length > 0) {
              console.log(`Cleaning up ${deleteRequests.length} files from R2...`);
              await Promise.all(deleteRequests);
            }

            await deleteDoc(doc(db, "posts", id));

            
            setPosts((prev) => prev.filter((post) => post.id !== id));
            setMenuVisible(false);
            setActivePostId(null);

            Alert.alert("Success", "Post deleted.");
          } catch (error) {
            console.error("Error during full deletion:", error);
            Alert.alert("Error", "Post removed, but some media files may remain in storage.");
          }
        },
      },
    ]
  );
};

  useEffect(() => {
    const enableAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true, 
          staysActiveInBackground: false,
          interruptionModeIOS: InterruptionModeIOS.DoNotMix,
          shouldDuckAndroid: true,
          interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
          playThroughEarpieceAndroid: false,
        });
      } catch (e) {
        console.log("Audio mode error:", e);
      }
    };
    enableAudio();
  }, []);

  const handleAddNewPost = () => {
    if (!selectedVideo || !description) {
      Alert.alert("Missing Info", "A demo video and description are required.");
      return;
    }

    const userId = auth.currentUser?.uid;
    if (!userId) {
      Alert.alert("Error", "User not logged in");
      return;
    }

    const tempId = "temp-" + Date.now();

    // Capture these NOW before clearing state
    const capturedDescription = description;
    const capturedTechStack = techStack;

    const tempPost = {
      id: tempId,
      user: currentUserName,
      userId,
      userImage: currentUserImage,
      description: capturedDescription,
      languages: capturedTechStack.split(',').map(s => s.trim()).filter(Boolean),
      videoUri: selectedVideo.uri,
      photos: selectedPhotos.map(p => p.uri),
      location: "Halifax, NS",
      timestamp: new Date().toISOString(),
      uploading: true
    };

    setPosts(prev => [tempPost, ...prev]);

    setIsPostModalVisible(false);
    setSelectedVideo(null);
    setSelectedPhotos([]);
    setDescription("");
    setTechStack("");

    // Pass captured values to avoid stale closure bug
    uploadInBackground(tempId, selectedVideo, selectedPhotos, userId, capturedDescription, capturedTechStack);
  };

  const uploadInBackground = async (tempId, video, photos, userId, capturedDescription, capturedTechStack) => {
    try {
      const uploadedVideo = await uploadMediaToR2({
        fileUri: video.uri,
        userId,
        mimeType: video.mimeType || "video/quicktime",
      });

      const uploadedPhotos = await Promise.all(
        photos.map(async (photo) => {
          const converted = await ImageManipulator.manipulateAsync(
            photo.uri,
            [],
            { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
          );
          return await uploadMediaToR2({
            fileUri: converted.uri,
            userId,
            mimeType: "image/jpeg",
          });
        })
      );

      const postData = {
        userId,
        userName: currentUserName,
        userImage: currentUserImage,
        description: capturedDescription,
        techStack: capturedTechStack.split(',').map(s => s.trim()).filter(Boolean),
        videoUrl: uploadedVideo.mediaUrl,
        photos: uploadedPhotos.map(p => p.mediaUrl),
        mediaCount: 1 + uploadedPhotos.length,
        createdAt: serverTimestamp(),
        likes: [],
        comments: [],
      };

      await addDoc(collection(db, "posts"), postData);

      setPosts(prev =>
        prev.map(p =>
          p.id === tempId
            ? {
                ...p,
                videoUri: uploadedVideo.mediaUrl,
                photos: uploadedPhotos.map(up => up.mediaUrl),
                uploading: false
              }
            : p
        )
      );

    } catch (error) {
      console.log("Upload error:", error);
    }
  };

  const animatedFabStyle = useAnimatedStyle(() => ({
    transform: [{ scale: fabScale.value }]
  }));

  const recordVideo = async () => {
    try {
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      const { status: audioStatus } = await Audio.requestPermissionsAsync();

      if (cameraStatus !== 'granted' || audioStatus !== 'granted') {
        Alert.alert("Permission needed", "Camera & mic required");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.5,
      });

      if (!result.canceled) {
        const video = result.assets[0];

        if (video.fileSize && video.fileSize > 50 * 1024 * 1024) {
          Alert.alert("Too large", "Max 50MB");
          return;
        }

        setSelectedVideo(video);
      }

    } catch (e) {
      console.log("Camera error:", e);
    }
  };

  const pickVideoFromLibrary = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert("Permission needed", "Allow gallery access");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Videos,
        allowsEditing: true,
        quality: 0.5,
      });

      if (!result.canceled) {
        setSelectedVideo(result.assets[0]);
      }

    } catch (e) {
      console.log("Gallery error:", e);
    }
  };

  const pickPhotos = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert("Permission needed", "Allow gallery access");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        selectionLimit: 5,
      });

      if (!result.canceled) {
        setSelectedPhotos(result.assets);
      }

    } catch (e) {
      console.log("Photo error:", e);
    }
  };

  const renderItem = ({ item, index }) => (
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
        liked={isPostLiked(item) || !!likedPosts[item.id]}
        onLike={() => toggleLike(item.id)}
        likeCount={item.likes?.length || 0}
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
    <View style={{ flex: 1, backgroundColor: isDarkMode ? '#000' : '#fff' }}>
      <StatusBar style={isDarkMode ? "light" : "dark"} />

      <Animated.View 
        style={[
          styles.bgBlob, 
          blob1Style, 
          { backgroundColor: colors.primary, opacity: isDarkMode ? 0.12 : 0.08 }
        ]} 
      />
      <Animated.View 
        style={[
          styles.bgBlob2, 
          blob2Style, 
          { backgroundColor: colors.accent, opacity: isDarkMode ? 0.1 : 0.06 }
        ]} 
      />

      <SafeAreaView style={styles.mainContainer}>
        
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.headerBtn}>
            <Ionicons name="menu-outline" size={30} color={colors.text} />
          </TouchableOpacity>

          <Svg width="120" height="40" viewBox="0 0 550 130">
            <Path fill={colors.text} d="M8.4,71.43c0-24.46,19.43-43.37,44.15-43.37,15.66,0,29.05,7.21,36.68,19.58.87,1.42.42,3.28-.99,4.15l-5.11,3.14c-1.66,1.02-3.86.33-4.59-1.47-3.66-9.04-12.37-16.12-27.04-16.12-16.91,0-29.31,13.17-29.31,34.1s10.38,34.23,30.44,34.23c14.72,0,22.51-7.61,25.6-15.63.72-1.87,2.93-2.65,4.64-1.6l5.02,3.08c1.42.87,1.87,2.73,1,4.14-7.29,11.76-21.13,19.15-36.25,19.15-25.33,0-44.24-19.08-44.24-43.37Z" />
            <Path fill={colors.text} d="M87.23,71.58c0-24.37,18.91-43.37,44.24-43.37s44.24,19,44.24,43.37-18.91,43.37-44.24,43.37-44.24-19-44.24-43.37ZM131.47,102.8c17.68,0,25.45-16.78,25.45-31.22s-6.16-31.22-25.45-31.22c-18.22,0-25.45,16.78-25.45,31.22s7.43,31.22,25.45,31.22Z" />
            <Path fill={colors.text} d="M368.92,28.22c16.4,0,29.79,6.62,37.36,18.81.94,1.52.49,3.52-1,4.51l-16.2,10.8c-1.92,1.28-4.51.37-5.26-1.81-1.94-5.73-6.05-10.42-14.31-10.42-11.63,0-14.66,12.38-14.66,21.4,0,9.8,2.6,21.57,15.01,21.57,8.31,0,11.88-5.49,13.54-10.71.72-2.26,3.4-3.19,5.34-1.83l16.36,11.46c1.84,1.29,2.31,3.85,1.01,5.68-7.5,10.58-20.72,17.19-37.12,17.19-26.71,0-45.62-18.74-45.62-43.37s18.65-43.28,45.54-43.28Z" />
            <Path fill={colors.text} d="M409.58,29.87V13.77c0-1.45,1.17-2.62,2.62-2.62h26.08c1.45,0,2.62,1.17,2.62,2.62v17.85c0,2.72,2.21,4.93,4.93,4.93h17.31c1.32,0,2.4,1.07,2.4,2.4v21.4c0,1.32-1.07,2.4-2.4,2.4h-21.02v12.84c0,8.33,4.16,11.02,10.58,11.02,3.7,0,7.45-.59,10.82-1.57,1.89-.55,3.81.79,3.94,2.76l1.33,19.82c.09,1.31-.67,2.53-1.87,3.05-5.06,2.19-13.64,4.22-22.1,4.22-19.86,0-35.13-8.85-35.13-33.74v-25.07l-.09-26.19Z" />
            <Path fill="#6366f1" d="M481.92,93.62c6.07,0,10.67,4.77,10.67,10.67s-4.6,10.58-10.67,10.58-10.58-4.68-10.58-10.58,4.51-10.67,10.58-10.67Z" />
            <Path fill={colors.text} d="M278.22,28.13c20.47,0,41.63,12.84,41.63,40.68,0,1.97-.11,4.06-.33,6.2-.2,2-1.9,3.51-3.91,3.51h-52.74c0,8.51,5.71,19.23,18.39,19.23,8.98,0,14.63-7.27,17.4-13.19.69-1.48,2.6-1.9,3.83-.82l14.77,12.99c-6.33,10.06-19.43,18.13-36.34,18.13-26.46,0-44.76-18.04-44.76-43.37s17-43.37,42.07-43.37ZM266.16,61.29h25.12c1.88,0,3.32-1.69,2.99-3.55-1.02-5.74-4.67-14.06-15.27-14.06-11.47,0-14.93,8.4-15.84,14.11-.29,1.84,1.14,3.5,3,3.5Z" />
            <Rect fill={colors.text} x="179.88" y="13.52" width="22.2" height="99.61" rx="3.55" />
            <Rect fill={colors.text} x="210.03" y="13.52" width="22.2" height="99.61" rx="3.55" />
          </Svg>

          <TouchableOpacity onPress={toggleTheme} style={styles.headerBtn}>
            <Ionicons name={isDarkMode ? "sunny" : "moon"} size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Main List */}
        <Animated.FlatList
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          data={posts} 
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }}
          showsVerticalScrollIndicator={false}
          style={{ backgroundColor: 'transparent' }}
        />

        {/* Animated FAB */}
        <Animated.View style={[styles.fabContainer, animatedFabStyle]}>
          <TouchableOpacity 
            style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]} 
            onPress={() => setIsPostModalVisible(true)}
          >
            <Ionicons name="add" size={32} color="white" />
          </TouchableOpacity>
        </Animated.View>

        {/* Search FAB */}
        <TouchableOpacity 
          style={[styles.searchFab, { backgroundColor: colors.accent, shadowColor: colors.accent }]} 
          onPress={() => navigation.navigate("Search", { posts })}
        >
          <Ionicons name="search" size={26} color="white" />
        </TouchableOpacity>

        {/* Modals */}
        <ProjectDetailModal
          visible={!!selectedProject}
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          colors={colors}
        />
        <CommentsModal
          visible={isCommentsVisible}
          onClose={closeComments}
          comments={posts.find(p => p.id === activeCommentPost?.id)?.comments ?? []}
          commentText={commentText}
          setCommentText={setCommentText}
          onSubmit={addComment}
          colors={colors}
        />
        
        {/* Creation Modal */}
        <Modal visible={isPostModalVisible} animationType="slide" transparent={true}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <View style={styles.glassOverlay}>
              <View style={[styles.modernForm, { backgroundColor: colors.card }]}>
                <View style={styles.formTop}>
                  <Text style={[styles.modalTitle, { color: colors.text }]}>Share Project</Text>
                  <TouchableOpacity onPress={() => setIsPostModalVisible(false)}>
                    <Ionicons name="close" size={28} color={colors.subtext} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                  <Text style={[styles.videoHeading, { color: colors.text }]}>Select your Demo Video</Text>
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
                      <Video source={{ uri: selectedVideo.uri }} style={{ flex: 1 }} resizeMode={ResizeMode.CONTAIN} />
                      <TouchableOpacity style={styles.removeMedia} onPress={() => setSelectedVideo(null)}>
                        <Ionicons name="trash" size={18} color="white" />
                      </TouchableOpacity>
                    </View>
                  )}

                  <Text style={[styles.pictureHeading, { color: colors.text }]}>Select Pictures (Optional)</Text>
                  <View style={styles.mediaRow}>
                    <TouchableOpacity style={[styles.mediaBtn, { backgroundColor: colors.inputBg }]} onPress={pickPhotos}>
                      <Ionicons name="images" size={24} color={colors.primary} />
                      <Text style={[styles.mediaBtnText, { color: colors.text }]}>Add Photos</Text>
                    </TouchableOpacity>
                  </View>

                  {selectedPhotos.length > 0 && (
                    <ScrollView horizontal style={{ marginTop: 10 }}>
                      {selectedPhotos.map((photo, index) => (
                        <View key={index} style={styles.photoPreviewThumbnail}>
                          <Image source={{ uri: photo.uri }} style={styles.thumbnailImage} />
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
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>

      {/* Delete Menu Modal */}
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
                <Text style={[styles.menuCancelText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: 'transparent' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  bgBlob: {
    position: 'absolute',
    width: 600,
    height: 600,
    borderRadius: 300,
    top: -100,
    left: -200,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 100,
    shadowOpacity: 0.8,
  },
  bgBlob2: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    bottom: -50,
    right: -150,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 100,
    shadowOpacity: 0.8,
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
  glassOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modernForm: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, height: height * 0.85 },
  formTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  modalTitle: { fontSize: 22, fontWeight: '800' },
  mediaRow: { flexDirection: 'row', gap: 15, marginBottom: 10 },
  mediaBtn: { flex: 1, height: 80, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  videoHeading: { marginBottom: 8, fontSize: 14, fontWeight: '600', marginTop: 10 },
  pictureHeading: { marginBottom: 8, fontSize: 14, fontWeight: '600', marginTop: 15 },
  mediaBtnText: { marginTop: 8, fontSize: 12, fontWeight: '600' },
  modernPreview: { height: 150, borderRadius: 18, overflow: 'hidden', marginTop: 15 },
  removeMedia: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255,0,0,0.8)', padding: 8, borderRadius: 10 },
  modernInput: { borderRadius: 18, padding: 18, marginTop: 15, fontSize: 16 },
  primaryBtn: { height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  primaryBtnText: { color: 'white', fontSize: 17, fontWeight: '700' },
  photoPreviewThumbnail: { width: 80, height: 80, marginRight: 10, borderRadius: 10, overflow: 'hidden' },
  thumbnailImage: { width: '100%', height: '100%' },
  removePhotoBadge: { position: 'absolute', top: 2, right: 2 },
});
