import 'react-native-gesture-handler';
import React, { useState, createContext, useContext } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
StyleSheet,
 Text,
 View,
 FlatList,
 Share,
 Alert,
 Image,
 TouchableOpacity,
 Modal,
 Dimensions,
 ScrollView,
 TextInput,
 KeyboardAvoidingView,
 Platform,
 TouchableWithoutFeedback,
 Keyboard,
} from 'react-native';
import {  SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from "./firebaseConfig";
import { doc, getDoc } from "firebase/firestore";

import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import ProfileScreen from "./src/screens/ProfileScreen"
import SignupScreen from "./src/screens/SignupScreen";
import LoginScreen from "./src/screens/LoginScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import UserProfileView from "./src/screens/UserProfileView";


const Stack = createNativeStackNavigator();
import EventsScreen from "./src/screens/EventsScreen"
import Dashboard from "./src/screens/Dashboard"

const { height, width } = Dimensions.get('window');
const drawer = createDrawerNavigator();

// --- 1. THEME CONTEXT ---
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {

    const [isDarkMode, setIsDarkMode] = useState(false);

    // Load theme when app starts
    React.useEffect(() => {
      loadTheme();
    }, []);

    const loadTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem("themeMode");

        if (storedTheme !== null) {
          setIsDarkMode(JSON.parse(storedTheme));
        }

      } catch (error) {
        console.log("Error loading theme:", error);
      }
    };

    const toggleTheme = async () => {

      const newValue = !isDarkMode;

      setIsDarkMode(newValue);

      try {
        await AsyncStorage.setItem("themeMode", JSON.stringify(newValue));
      } catch (error) {
        console.log("Error saving theme:", error);
      }

    };

    const theme = {
      isDarkMode,
      toggleTheme,
      colors: {
        background: isDarkMode ? '#0A0A0A' : '#F2F2F7',
        card: isDarkMode ? '#1C1C1E' : '#FFFFFF',
        text: isDarkMode ? '#FFFFFF' : '#000000',
        subtext: isDarkMode ? '#8E8E93' : '#636366',
        border: isDarkMode ? '#38383A' : '#E5E5EA',
        primary: '#6366f1',
        accent: '#818cf8',
        inputBg: isDarkMode ? '#2C2C2E' : '#E9E9EB',
      }
    };

    return (
      <ThemeContext.Provider value={theme}>
        {children}
      </ThemeContext.Provider>
    );
  };

export const useTheme = () => useContext(ThemeContext);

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

// --- 2. PROJECT SHOWCASE SCREEN ---
function Project_Showcase({ navigation, route }) {
 const { colors, isDarkMode, toggleTheme } = useTheme();
 
 const [posts, setPosts] = useState(INITIAL_POSTS);
 const [selectedProject, setSelectedProject] = useState(null);
 const [isPostModalVisible, setIsPostModalVisible] = useState(false);
 const [menuVisible, setMenuVisible] = useState(false);
 const [activePostId, setActivePostId] = useState(null);

 const [description, setDescription] = useState('');
 const [techStack, setTechStack] = useState('');
 const [selectedVideo, setSelectedVideo] = useState(null);

 const [likedPosts, setLikedPosts] = useState({});
 const [commentsByPost, setCommentsByPost] = useState({});
 const [isCommentsVisible, setIsCommentsVisible] = useState(false);
 const [commentText, setCommentText] = useState('');
 const [activeCommentPost, setActiveCommentPost] = useState(null);

 const [currentUserName, setCurrentUserName] = useState("");

//Get current user's name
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


 React.useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const storedPosts = await AsyncStorage.getItem("posts");
      if (storedPosts) {
        setPosts(JSON.parse(storedPosts));
      } else {
        setPosts(INITIAL_POSTS);
      }
    } catch (error) {
      console.log("Error loading posts");
    }
  };

  const savePosts = async (newPosts) => {
    try {
      await AsyncStorage.setItem("posts", JSON.stringify(newPosts));
    } catch (error) {
      console.log("Error saving posts");
    }
  };

 const pickVideoFromLibrary = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return Alert.alert("Permission required");
  const result = await ImagePicker.launchImageLibraryAsync({
   mediaTypes: ImagePicker.MediaTypeOptions.Videos,
   allowsEditing: true,
   quality: 1,
  });
  if (!result.canceled) setSelectedVideo(result.assets[0].uri);
 };

 const recordVideo = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return Alert.alert("Permission required");
  const result = await ImagePicker.launchCameraAsync({
   mediaTypes: ImagePicker.MediaTypeOptions.Videos,
   allowsEditing: true,
   quality: 1,
  });
  if (!result.canceled) setSelectedVideo(result.assets[0].uri);
 };

 const handleAddNewPost = async () => {
  if (!selectedVideo || !description) {
    Alert.alert("Missing Info", "Please provide a video and description.");
    return;
  }

  const newProject = {
    id: Date.now().toString(),
    user: currentUserName,
    userId: auth.currentUser?.uid,
    location: 'Halifax, NS',
    videoUri: selectedVideo,
    description: description,
    languages: techStack.split(',').map(s => s.trim()),
  };

  const updatedPosts = [newProject, ...posts];

  setPosts(updatedPosts);
  await savePosts(updatedPosts);

  setSelectedVideo(null);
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

 React.useEffect(() => {
    loadLikes();
  }, []);

  const loadLikes = async () => {
    const storedLikes = await AsyncStorage.getItem("likes");
    if (storedLikes) {
      setLikedPosts(JSON.parse(storedLikes));
    }
  };

  const saveLikes = async (likes) => {
    await AsyncStorage.setItem("likes", JSON.stringify(likes));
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

  React.useEffect(() => {
    loadComments();
  }, []);

  const loadComments = async () => {
    const storedComments = await AsyncStorage.getItem("comments");
    if (storedComments) {
      setCommentsByPost(JSON.parse(storedComments));
    }
  };

  const saveComments = async (comments) => {
    await AsyncStorage.setItem("comments", JSON.stringify(comments));
  };

  // Function to share post
  const sharePost = async (post) => {
    try {
      const deepLink = Linking.createURL(`post/${post.id}`);

      await Share.share({
        message:
          `Check out this project on Collect.\n\n` +
          `${post.description}\n\n` +
          `Open in app:\n${deepLink}`
      });
    } catch (error) {
      Alert.alert("Error", "Could not share this post.");
    }
  };


  // Open correct post from shared link
  React.useEffect(() => {
    const id = route?.params?.id;
    if (!id) return;

    const postToOpen = posts.find(p => p.id === id);
    if (postToOpen) {
      setSelectedProject(postToOpen);
    } else {
      Alert.alert("Post not found");
    }
  }, [route?.params?.id, posts]);

  // Function to open comments modal
  const openComments = (post) => {
    setActiveCommentPost(post);
    setIsCommentsVisible(true);
  };

  // Functions to close comments modal
  const closeComments = () => {
    setIsCommentsVisible(false);
    setActiveCommentPost(null);
    setCommentText('');
  };

  // Function to add comment on post
  const addComment = async () => {
    if (!activeCommentPost) return;

    const text = commentText.trim();
    if (!text) return;

    const newComment = {
      id: Date.now().toString(),
      user: currentUserName,
      text,
      time: new Date().toLocaleString(),
    };

    const updatedComments = {
      ...commentsByPost,
      [activeCommentPost.id]: [
        newComment,
        ...(commentsByPost[activeCommentPost.id] ?? [])
      ],
    };

    setCommentsByPost(updatedComments);
    await saveComments(updatedComments);

    setCommentText('');
  };



 const renderItem = ({ item }) => (
  <View style={[styles.cardWrapper]}>
    <TouchableOpacity
    style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    onPress={() => setSelectedProject(item)}
    activeOpacity={0.95}
    >
       {auth.currentUser?.uid === item.userId && (
          <TouchableOpacity 
            style={styles.menuDots} 
            onPress={() => {
              setActivePostId(item.id);
              setMenuVisible(true);
            }}
          >
          <Ionicons name="ellipsis-horizontal" size={22} color={colors.subtext} />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => {
            const tappedUserId = item.userId;

            if(auth.currentUser?.uid === tappedUserId){
              navigation.navigate("My Profile");
            } 
            else{
              navigation.navigate("UserProfileView", {
              userId: tappedUserId,
              userName: item.user,
              });
            }         
          }}
          >
          <View style={[styles.avatar, { backgroundColor: colors.primary }]} />
          <View>
            <Text style={[styles.username, { color: colors.text }]}>{item.user}</Text>
            <Text style={[styles.location, { color: colors.subtext }]}>{item.location}</Text>
          </View>
        </TouchableOpacity>
    
    <View style={styles.videoContainer}>
        <Video
            source={{ uri: item.videoUri }}
            style={styles.videoThumbnail}
            resizeMode={ResizeMode.CONTAIN}
            isLooping
            shouldPlay={!selectedProject && !isPostModalVisible}
            isMuted
        />
        <View style={styles.playOverlay}>
            <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
        </View>
    </View>

    <View style={styles.cardFooter}>
        <TouchableOpacity onPress={() => toggleLike(item.id)}>
          <Ionicons name={likedPosts[item.id] ? "heart" : "heart-outline"} size={24} color={likedPosts[item.id] ? "red" : "black"}/>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => sharePost(item)}>
          <Ionicons name="share-social-outline" size={24} color="black" style={{ marginLeft: 15 }}/>
        </TouchableOpacity>

      <TouchableOpacity onPress={() => openComments(item)}>
          <Ionicons name="chatbubble-outline" size={24} color="black" style={{ marginLeft: 15 }}/>
      </TouchableOpacity>

    </View>
    
    <View style={styles.descriptionPreview}>
        <Text numberOfLines={2} style={[styles.previewText, { color: colors.text }]}>
            <Text style={{ fontWeight: '700' }}>{item.user} </Text>
            {item.description}
        </Text>
    </View>
    </TouchableOpacity>
  </View>
 );

 return (
  <SafeAreaView style={[styles.mainContainer, { backgroundColor: colors.background }]}>
    {/* Header */}
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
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

    <FlatList
      data={posts} 
      renderItem={renderItem}
      keyExtractor={item => item.id}
      contentContainerStyle={{ paddingBottom: 120, paddingTop: 10 }}
      showsVerticalScrollIndicator={false}
    />

    {/* FAB - Elevated and Modern */}
    <TouchableOpacity 
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]} 
        onPress={() => setIsPostModalVisible(true)}
    >
      <Ionicons name="add" size={32} color="white" />
    </TouchableOpacity>

    {/* --- PROJECT DETAIL VIEW --- */}
    <Modal visible={!!selectedProject} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.detailContainer, { backgroundColor: colors.background }]}>
       <View style={styles.detailHeaderLine} />
       <TouchableOpacity onPress={() => setSelectedProject(null)} style={styles.detailClose}>
         <Ionicons name="chevron-down" size={30} color={colors.subtext} />
       </TouchableOpacity>
       
       <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <Video
         source={{ uri: selectedProject?.videoUri }}
         style={styles.detailVideo}
         useNativeControls
         resizeMode={ResizeMode.CONTAIN}
         shouldPlay={!!selectedProject}
        />
        <View style={styles.detailBody}>
         <Text style={[styles.detailTitle, { color: colors.text }]}>{selectedProject?.user}'s Project</Text>
         <View style={[styles.detailLocationBadge, { backgroundColor: colors.inputBg }]}>
            <Ionicons name="location" size={14} color={colors.primary} />
            <Text style={[styles.detailLocationText, { color: colors.subtext }]}>{selectedProject?.location}</Text>
         </View>
         
         <Text style={[styles.detailDesc, { color: colors.text }]}>{selectedProject?.description}</Text>
         
         <Text style={[styles.sectionTitle, { color: colors.text }]}>Technologies Used</Text>
         <View style={styles.techBadgeContainer}>
            {selectedProject?.languages?.map((lang, index) => (
                <View key={index} style={[styles.techBadge, { backgroundColor: colors.primary + '15' }]}>
                    <Text style={[styles.techText, { color: colors.primary }]}>{lang}</Text>
                </View>
            ))}
         </View>
        </View>
       </ScrollView>
      </View>
    </Modal>

    {/* --- NEW POST FORM --- */}
    <Modal visible={isPostModalVisible} animationType="slide" transparent={true}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
      <View style={styles.glassOverlay}>
        <View style={[styles.modernForm, { backgroundColor: colors.card }]}>
          <View style={styles.formTop}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Share Project</Text>
            <TouchableOpacity onPress={() => setIsPostModalVisible(false)}>
              <Ionicons name="close" size={28} color={colors.subtext} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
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

    {/* Comments Modal ======================================================= */}
          <Modal
            visible={isCommentsVisible}
            animationType="slide"
            transparent={true}
            onRequestClose={closeComments}
          >
          <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View style={styles.modalOverlay}>
              <KeyboardAvoidingView
                style={{ width: '100%' }}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={0}
              >
                <View style={styles.modalContent}>
                  {/* Header */}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ fontSize: 20, fontWeight: 'bold' }}>Comments</Text>
                    <TouchableOpacity onPress={closeComments}>
                      <Ionicons name="close-circle" size={30} color="gray" />
                    </TouchableOpacity>
                </View>

                {/* Comment List */}
                <FlatList
                  data={commentsByPost[activeCommentPost?.id] ?? []}
                  keyExtractor={(item) => item.id}
                  keyboardShouldPersistTaps="handled"
                  ListEmptyComponent={
                    <Text style={{ marginTop: 20, color: '#666' }}>
                      No comments yet.
                    </Text>
                  }
                  renderItem={({ item }) => (
                    <View style={{ paddingVertical: 12 }}>
                      <Text style={{ fontWeight: 'bold' }}>{item.user}</Text>
                      <Text style={{ color: '#333', marginTop: 4 }}>{item.text}</Text>
                      <Text style={{ fontSize: 12, color: '#999', marginTop: 2 }}>{item.time}</Text>
                    </View>
                  )}
                />

                {/* Add Comment */}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                  <TextInput
                  style={[styles.input, { flex: 1, marginRight: 10 }]}
                  placeholder="Write a comment..."
                  value={commentText}
                  onChangeText={setCommentText}
                  multiline
                  />
                  <TouchableOpacity
                    style={[styles.submitBtn, { marginTop: 0, paddingHorizontal: 15 }]}
                    onPress={addComment}
                    >
                    <Text style={styles.submitText}>Post</Text>
                  </TouchableOpacity>
                </View>

            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>

    <Modal
      transparent={true}
      visible={menuVisible}
      animationType="fade"
    >
      <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
        <View style={{
          flex:1,
          backgroundColor:"rgba(0,0,0,0.4)",
          justifyContent:"center",
          alignItems:"center"
        }}>
          <View style={{
            backgroundColor:"white",
            padding:20,
            borderRadius:15,
            width:200
          }}>

            <TouchableOpacity
              style={{ padding:10 }}
              onPress={() => deletePost(activePostId)}
            >
              <Text style={{ color:"red", fontWeight:"bold", textAlign:"center"}}>
                Delete Post
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{ padding:10 }}
              onPress={() => setMenuVisible(false)}
            >
              <Text style={{ textAlign:"center" }}>
                Cancel
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>


    <StatusBar style={isDarkMode ? "light" : "dark"} />
  </SafeAreaView>
 );
}

// ---  MAIN APP EXPORT ---
export default function App() {
  const linking = {
  prefixes: [Linking.createURL('/')],
  config: {
    screens: {
      "Project Showcase": "post/:id",
    },
  },
};

 return (
  <GestureHandlerRootView style={{ flex: 1 }}>
    <ThemeProvider>
      <NavigationContainer linking={linking}>
        <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
          {/* Auth screens first */}
          <Stack.Screen name="Welcome" component={WelcomeScreen}/>
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />

          {/* Main app (drawer) */}
          <Stack.Screen name="Main">
            {() => (
              <drawer.Navigator 
                initialRouteName="Project Showcase"
                screenOptions={{
                  headerShown: false,
                  drawerStyle: { width: 240 },
                }}
              >
                <drawer.Screen name="Project Showcase" component={Project_Showcase} />
                <drawer.Screen name="My Profile" component={ProfileScreen} />
                <drawer.Screen name="Events" component={EventsScreen} />
                <drawer.Screen name="Dashboard" component={Dashboard} />
              </drawer.Navigator>
            )}
          </Stack.Screen>

          <Stack.Screen name="UserProfileView" component={UserProfileView} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  </GestureHandlerRootView>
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
 headerBtn: {
  width: 40,
  height: 40,
  borderRadius: 20,
  justifyContent: 'center',
  alignItems: 'center',
 },
 cardWrapper: {
  paddingHorizontal: 12,
  paddingVertical: 8,
 },
 card: {
  borderRadius: 24,
  overflow: 'hidden',
  borderWidth: 1,
  elevation: 2,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.05,
  shadowRadius: 10,
 },
 cardHeader: { flexDirection: 'row', alignItems: 'center', padding: 16 },
 avatar: { width: 38, height: 38, borderRadius: 12, marginRight: 12 },
 username: { fontWeight: '700', fontSize: 15 },
 location: { fontSize: 11, marginTop: 1 },
 menuDots: { position: 'absolute', top: 20, right: 16, zIndex: 10 },
 videoContainer: { width: '100%', height: 320, position: 'relative' },
 videoThumbnail: { width: '100%', height: '100%' },
 playOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, 
    justifyContent: 'center', 
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)' 
 },
 cardFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingHorizontal: 16, 
    paddingTop: 16 
 },
 actionGroup: { flexDirection: 'row', alignItems: 'center' },
 descriptionPreview: { paddingHorizontal: 16, paddingVertical: 12 },
 previewText: { fontSize: 14, lineHeight: 18 },
 fab: {
  position: 'absolute',
  bottom: 40,
  right: 25,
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

 // Detail View
 detailContainer: { flex: 1 },
 detailHeaderLine: { 
    width: 40, height: 5, backgroundColor: '#ccc', 
    borderRadius: 3, alignSelf: 'center', marginTop: 10 
 },
 detailClose: { alignSelf: 'center', padding: 10 },
 detailVideo: { width: '100%', height: 400, backgroundColor: '#000' },
 detailBody: { padding: 24 },
 detailTitle: { fontSize: 26, fontWeight: '800' },
 detailLocationBadge: { 
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, marginTop: 8
 },
 detailLocationText: { fontSize: 13, marginLeft: 4, fontWeight: '600' },
 detailDesc: { fontSize: 17, marginTop: 20, lineHeight: 26, opacity: 0.9 },
 sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 30 },
 techBadgeContainer: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 15, gap: 10 },
 techBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12 },
 techText: { fontWeight: '700', fontSize: 14 },

 // Form Styles
 glassOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
 modernForm: { borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 25, height: height * 0.8 },
 formTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
 modalTitle: { fontSize: 22, fontWeight: '800' },
 mediaRow: { flexDirection: 'row', gap: 15 },
 mediaBtn: { flex: 1, height: 80, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
 mediaBtnText: { marginTop: 8, fontSize: 12, fontWeight: '600' },
 modernPreview: { height: 150, borderRadius: 18, overflow: 'hidden', marginTop: 15 },
 removeMedia: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(255,0,0,0.8)', padding: 8, borderRadius: 10 },
 modernInput: { borderRadius: 18, padding: 18, marginTop: 15, fontSize: 16 },
 primaryBtn: { height: 60, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
 primaryBtnText: { color: 'white', fontSize: 17, fontWeight: '700' },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)', // Dim the background
    justifyContent: 'flex-end',         // Pull content to bottom
  },
  modalContent: {
    height: height * 0.75,              // Set a specific height (e.g., 75%)
    backgroundColor: 'white',           // Use a solid color (or colors.card for dark mode)
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    backgroundColor: '#fafafa',
  },
  submitBtn: {
    backgroundColor: '#6366f1',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontWeight: 'bold',
  },
});