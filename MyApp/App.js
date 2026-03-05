import 'react-native-gesture-handler';
import React, { useState } from 'react';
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
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Linking from 'expo-linking';

import { createDrawerNavigator } from '@react-navigation/drawer';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import ProfileScreen from "./src/screens/ProfileScreen"
import EventsScreen from "./src/screens/EventsScreen"
import Dashboard from "./src/screens/Dashboard"

const { height, width } = Dimensions.get('window'); // Needed for the 80% modal height
const drawer = createDrawerNavigator();

const POSTS = [
 {
  id: '1',
  user: 'Akash Maity',
  videoUri: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4',
  description: 'AI-powered student assistant built with React Native and n8n.',
  languages: ['TypeScript', 'Python', 'Node.js'],
  location: 'Dalhousie University',
 },
 {
  id: '2',
  user: 'collect_halifax',
  location: 'Halifax, NS',
  videoUri: 'https://d23dyxeqlo5psv.cloudfront.net/big_buck_bunny.mp4',
  description: 'New community event this weekend. Join us!',
  languages: ['React Native', 'Firebase'],
 },
];


function Project_Showcase({navigation, route}) {
 const [posts, setPosts] = useState(POSTS);
 const [description, setDescription] = useState('');
 const [techStack, setTechStack] = useState('');
 const [selectedProject, setSelectedProject] = useState(null);
 const [isPostModalVisible, setIsPostModalVisible] = useState(false);
 const [selectedVideo, setSelectedVideo] = useState(null);
 const [menuVisible, setMenuVisible] = useState(false);
 const [activePostId, setActivePostId] = useState(null);
 const [likedPosts, setLikedPosts] = useState({});
 const [commentsByPost, setCommentsByPost] = useState({});
 const [isCommentsVisible, setIsCommentsVisible] = useState(false);
 const [commentText, setCommentText] = useState('');
 const [activeCommentPost, setActiveCommentPost] = useState(null); 

  // Function to handle deletion
  const deletePost = (id) => {
    setPosts(posts.filter(post => post.id !== id));
    setMenuVisible(false);
  };

  // Function to toggle like button
  const toggleLike = (id) => {
  setLikedPosts(prev => ({
    ...prev,
    [id]: !prev[id],
  }));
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
const addComment = () => {
  if (!activeCommentPost) return;

  const text = commentText.trim();
  if (!text) return;

  const newComment = {
    id: Date.now().toString(),
    user: 'Current User',
    text,
    time: new Date().toLocaleString(),
  };

  setCommentsByPost(prev => {
    const existing = prev[activeCommentPost.id] ?? [];
    return {
      ...prev,
      [activeCommentPost.id]: [newComment, ...existing], // newest first
    };
  });

  setCommentText('');
};


 // Function to pick video from library=======================================================
 const pickVideoFromLibrary = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
   alert("Permission required to access camera roll.");
   return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
   mediaTypes: ImagePicker.MediaTypeOptions.Videos,
   allowsEditing: true,
   quality: 1,
  });

  if (!result.canceled) {
   setSelectedVideo(result.assets[0].uri);
  }
 };

// Function to pick images from library=======================================================
 const pickImagesFromLibrary = async () => {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
   alert("Permission required to access camera roll.");
   return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
   mediaTypes: ImagePicker.MediaTypeOptions.Photos,
   allowsEditing: true,
   quality: 1,
  });

  if (!result.canceled) {
   setSelectedVideo(result.assets[0].uri);
  }
 };

 // Function to record video using camera=======================================================
 const recordVideo = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
   alert("Permission required to access camera.");
   return;
  }

  const result = await ImagePicker.launchCameraAsync({
   mediaTypes: ImagePicker.MediaTypeOptions.Videos,
   allowsEditing: true,
   quality: 1,
  });

  if (!result.canceled) {
   setSelectedVideo(result.assets[0].uri);
  }
 };


 // Render function for each post card=======================================================
 const renderItem = ({ item }) => (
  <TouchableOpacity
   style={styles.card}
   onPress={() => setSelectedProject(item)}
   activeOpacity={0.9}
  >

    <TouchableOpacity 
      style={styles.menuDots} 
      onPress={() => {
        setActivePostId(item.id);
        setMenuVisible(true);
      }}
    >
      <Ionicons name="ellipsis-vertical" size={20} color="#666" />
    </TouchableOpacity>

   <View style={styles.cardHeader}>
    <View style={styles.avatar} />
    <View>
     <Text style={styles.username}>{item.user}</Text>
     <Text style={styles.location}>{item.location}</Text>
    </View>
   </View>
   
   <Video
    source={{ uri: item.videoUri }}
    style={styles.videoThumbnail}
    resizeMode={ResizeMode.COVER}
    isLooping
    shouldPlay={!selectedProject}
    isMuted
   />
 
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
  </TouchableOpacity>
 );

  const newPost = () => {
   if (!selectedVideo || !description) {
    alert("Please provide at least a video and a description.");
    return;
   }

   const newProjectObject = {
    id: Date.now().toString(),
    user: 'Current User',
    location: 'Halifax, NS',
    videoUri: selectedVideo,
    description: description,
    languages: techStack.split(',').map(s => s.trim()),
   };

   // Update the list (putting the newest at the top)
   setPosts([newProjectObject, ...posts]);

   // Reset form and close modal
   setSelectedVideo(null);
   setDescription('');
   setTechStack('');
   setIsPostModalVisible(false);
  };


 return (
  <SafeAreaView style={styles.mainContainer}>
  <View style={styles.header}>
  <TouchableOpacity onPress={() => navigation.openDrawer()}>
     <Text style={styles.menuIcon}>≡</Text>
    </TouchableOpacity>
    <Svg width="120" height="40" viewBox="0 0 550 130">
     <Path fill="black" d="M8.4,71.43c0-24.46,19.43-43.37,44.15-43.37,15.66,0,29.05,7.21,36.68,19.58.87,1.42.42,3.28-.99,4.15l-5.11,3.14c-1.66,1.02-3.86.33-4.59-1.47-3.66-9.04-12.37-16.12-27.04-16.12-16.91,0-29.31,13.17-29.31,34.1s10.38,34.23,30.44,34.23c14.72,0,22.51-7.61,25.6-15.63.72-1.87,2.93-2.65,4.64-1.6l5.02,3.08c1.42.87,1.87,2.73,1,4.14-7.29,11.76-21.13,19.15-36.25,19.15-25.33,0-44.24-19.08-44.24-43.37Z" />
     <Path fill="black" d="M87.23,71.58c0-24.37,18.91-43.37,44.24-43.37s44.24,19,44.24,43.37-18.91,43.37-44.24,43.37-44.24-19-44.24-43.37ZM131.47,102.8c17.68,0,25.45-16.78,25.45-31.22s-6.16-31.22-25.45-31.22c-18.22,0-25.45,16.78-25.45,31.22s7.43,31.22,25.45,31.22Z" />
     <Path fill="black" d="M368.92,28.22c16.4,0,29.79,6.62,37.36,18.81.94,1.52.49,3.52-1,4.51l-16.2,10.8c-1.92,1.28-4.51.37-5.26-1.81-1.94-5.73-6.05-10.42-14.31-10.42-11.63,0-14.66,12.38-14.66,21.4,0,9.8,2.6,21.57,15.01,21.57,8.31,0,11.88-5.49,13.54-10.71.72-2.26,3.4-3.19,5.34-1.83l16.36,11.46c1.84,1.29,2.31,3.85,1.01,5.68-7.5,10.58-20.72,17.19-37.12,17.19-26.71,0-45.62-18.74-45.62-43.37s18.65-43.28,45.54-43.28Z" />
     <Path fill="black" d="M409.58,29.87V13.77c0-1.45,1.17-2.62,2.62-2.62h26.08c1.45,0,2.62,1.17,2.62,2.62v17.85c0,2.72,2.21,4.93,4.93,4.93h17.31c1.32,0,2.4,1.07,2.4,2.4v21.4c0,1.32-1.07,2.4-2.4,2.4h-21.02v12.84c0,8.33,4.16,11.02,10.58,11.02,3.7,0,7.45-.59,10.82-1.57,1.89-.55,3.81.79,3.94,2.76l1.33,19.82c.09,1.31-.67,2.53-1.87,3.05-5.06,2.19-13.64,4.22-22.1,4.22-19.86,0-35.13-8.85-35.13-33.74v-25.07l-.09-26.19Z" />
     <Path fill="#6366f1" d="M481.92,93.62c6.07,0,10.67,4.77,10.67,10.67s-4.6,10.58-10.67,10.58-10.58-4.68-10.58-10.58,4.51-10.67,10.58-10.67Z" />
     <Path fill="black" d="M278.22,28.13c20.47,0,41.63,12.84,41.63,40.68,0,1.97-.11,4.06-.33,6.2-.2,2-1.9,3.51-3.91,3.51h-52.74c0,8.51,5.71,19.23,18.39,19.23,8.98,0,14.63-7.27,17.4-13.19.69-1.48,2.6-1.9,3.83-.82l14.77,12.99c-6.33,10.06-19.43,18.13-36.34,18.13-26.46,0-44.76-18.04-44.76-43.37s17-43.37,42.07-43.37ZM266.16,61.29h25.12c1.88,0,3.32-1.69,2.99-3.55-1.02-5.74-4.67-14.06-15.27-14.06-11.47,0-14.93,8.4-15.84,14.11-.29,1.84,1.14,3.5,3,3.5Z" />
     <Rect fill="black" x="179.88" y="13.52" width="22.2" height="99.61" rx="3.55" />
     <Rect fill="black" x="210.03" y="13.52" width="22.2" height="99.61" rx="3.55" />
    </Svg>
   </View>
  
   <FlatList
    data={posts} 
    renderItem={renderItem}
    keyExtractor={item => item.id}
    contentContainerStyle={{ paddingBottom: 100 }}
   />

   <TouchableOpacity
    style={styles.fab}
    onPress={() => setIsPostModalVisible(true)}
   >
    <Ionicons name="add" size={35} color="white" />
   </TouchableOpacity>

 {/* Modal for project details=======================================================  */}
   <Modal visible={!!selectedProject} animationType="slide" transparent={true}>
    <View style={styles.modalOverlay}>
     <View style={styles.modalContent}>
     <TouchableOpacity onPress={() => { setSelectedProject(null); navigation.setParams({ id: undefined });}} style={styles.closeBtn}>
       <Ionicons name="close-circle" size={35} color="gray" />
     </TouchableOpacity>
     
      <ScrollView showsVerticalScrollIndicator={false}>
       <Video
        source={{ uri: selectedProject?.videoUri }}
        style={styles.detailVideo}
        useNativeControls
        resizeMode={ResizeMode.CONTAIN}
        shouldPlay
       />
       <View style={styles.detailTextContainer}>
        <Text style={styles.detailTitle}>{selectedProject?.user}</Text>
        <Text style={styles.detailDesc}>{selectedProject?.description}</Text>
        <Text style={styles.langHeader}>Tech Stack:</Text>
        <Text style={styles.languages}>{selectedProject?.languages?.join(' • ')}</Text>
       </View>
      </ScrollView>
     </View>
    </View>
   </Modal>

{/* // Modal for creating new post======================================================= */}
   <Modal
    visible={isPostModalVisible}
    animationType="fade"
    transparent={true}
    onRequestClose={() => setIsPostModalVisible(false)}
   >
    <View style={styles.centeredOverlay}>
     <View style={styles.postFormContainer}>
      <View style={styles.postHeader}>
       <Text style={styles.modalTitle}>New Project</Text>
       <TouchableOpacity onPress={() => setIsPostModalVisible(false)}>
        <Ionicons name="close-circle" size={30} color="#ff4d4d" />
       </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
      
       <Text style={styles.inputLabel}>Demo Video (Mandatory)</Text>
       <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <TouchableOpacity
         style={[styles.submitBtn, { flex: 1, marginRight: 5 }]} onPress={recordVideo}>
         <Text style={styles.submitText}>Record</Text>
        </TouchableOpacity>

        <TouchableOpacity
         style={[styles.submitBtn, { flex: 1, marginLeft: 5 }]} onPress={pickVideoFromLibrary}>
         <Text style={styles.submitText}>Upload</Text>
        </TouchableOpacity>
       </View>

       {selectedVideo && (
        <View style={styles.videoPreviewContainer}>
         <Video
          source={{ uri: selectedVideo }}
          style={styles.previewVideo}
          useNativeControls
          resizeMode={ResizeMode.CONTAIN}
         />

         <TouchableOpacity 
          style={styles.deleteBadge} 
          onPress={() => setSelectedVideo(null)}
         >
          <Ionicons name="close" size={20} color="white" />
         </TouchableOpacity>
        </View>
       )}

       <Text style={styles.inputLabel}>Project Images (Optional)</Text>
       <TouchableOpacity style={styles.imageUploadPlaceholder} onPress={pickImagesFromLibrary}>
        <Ionicons name="camera-outline" size={30} color="#6366f1" />
        <Text style={{color: '#6366f1'}}>Upload Photos</Text>
       </TouchableOpacity>

       <Text style={styles.inputLabel}>Description</Text>
       <TextInput
        style={[styles.input, { height: 80 }]}
        placeholder="What did you build?"
        multiline
        value={description}
        onChangeText={setDescription} // Bind state
       />

       <Text style={styles.inputLabel}>Tech Stack (Comma separated)</Text>
       <TextInput 
        style={styles.input} 
        placeholder="React Native, Firebase, etc." 
        value={techStack}
        onChangeText={setTechStack} // Bind state
       />

       <TouchableOpacity style={styles.submitBtn} onPress={() => {newPost()}}>
        <Text style={styles.submitText}>Post Project</Text>
       </TouchableOpacity>
      </ScrollView>
     </View>
    </View>
   </Modal>

      <Modal
        visible={menuVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity 
          style={styles.menuOverlay} 
          activeOpacity={1} 
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuContainer}>
            <TouchableOpacity style={styles.menuOption} onPress={() => { /* Add Edit Logic */ }}>
              <Ionicons name="create-outline" size={20} color="black" />
              <Text style={styles.menuOptionText}>Edit Post</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.menuOption, { borderBottomWidth: 0 }]} 
              onPress={() => deletePost(activePostId)}
            >
              <Ionicons name="trash-outline" size={20} color="#ff4d4d" />
              <Text style={[styles.menuOptionText, { color: '#ff4d4d' }]}>Delete Post</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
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

   <StatusBar style="auto" />
  </SafeAreaView>
 );
}

// // Placeholder screens for drawer navigation=======================================================
 
// function ProfileScreen({ navigation }) {
//  return (
//   <SafeAreaView style={styles.mainContainer}>
//    <View style={styles.header}>
//     <TouchableOpacity onPress={() => navigation.openDrawer()}>
//      <Text style={styles.menuIcon}>≡</Text>
//     </TouchableOpacity>
//     <Text style={styles.headerTitle}>My Profile</Text>
//     <View style={{ width: 32 }} /> {/* Empty view to balance the header layout */}
//    </View>
//    <View style={styles.centeredContent}>
//     <Ionicons name="person-circle-outline" size={100} color="#6366f1" />
//     <Text>Profile Screen</Text>
//    </View>
//   </SafeAreaView>
//  );
// }

function AboutUs({ navigation }) {
 return (
  <SafeAreaView style={styles.mainContainer}>
   <View style={styles.header}>
    <TouchableOpacity onPress={() => navigation.openDrawer()}>
     <Text style={styles.menuIcon}>≡</Text>
    </TouchableOpacity>
    <Text style={styles.headerTitle}>About Us</Text>
    <View style={{ width: 32 }} />
   </View>
   <View style={styles.centeredContent}>
    <Text>About Us Screen</Text>
   </View>
  </SafeAreaView>
 );
}



// function Events({ navigation }) {
//  return (
//   <SafeAreaView style={styles.mainContainer}>
//    <View style={styles.header}>
//     <TouchableOpacity onPress={() => navigation.openDrawer()}>
//      <Text style={styles.menuIcon}>≡</Text>
//     </TouchableOpacity>
//     <Text style={styles.headerTitle}>Events</Text>
//     <View style={{ width: 32 }} />
//    </View>
//    <View style={styles.centeredContent}>
//     <Text>Events Screen</Text>
//    </View>
//   </SafeAreaView>
//  );
// }

export default function App() {

  //linking for share function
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
      <NavigationContainer linking={linking}>
        <drawer.Navigator 
          initialRouteName="Project Showcase"
          screenOptions={{
            headerShown: false,
            drawerStyle: {
              backgroundColor: '#fff',
              width: 240,
            },
            sceneContainerStyle: { flex: 1 },
          }}
        >
          <drawer.Screen name="Project Showcase" component={Project_Showcase} />
          <drawer.Screen name="My Profile" component={ProfileScreen} />
          <drawer.Screen name="About Us" component={AboutUs} />
          <drawer.Screen name="Events" component={EventsScreen} />
          <drawer.Screen name="Dashboard" component={Dashboard} />
        </drawer.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
 mainContainer: {
  flex: 1,
  backgroundColor: '#f8f8f8',
 },
 header: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 20,
  paddingVertical: 15,
  borderBottomWidth: 1,
  borderBottomColor: '#eee',
  backgroundColor: '#fff',
 },
 menuIcon: {
  fontSize: 32,
  fontWeight: 'bold',
 },
 card: {
  backgroundColor: '#fff',
  marginBottom: 20,
  marginHorizontal: 15,
  borderRadius: 15,
  overflow: 'hidden',
  elevation: 3,
  marginTop: 10
 },
 cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,   // 👈 smaller vertical padding
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    marginRight: 20,
  },
 username: {
  fontWeight: 'bold',
  fontSize: 16
 },
 location: {
  fontSize: 12,
  color: '#666'
 },
 videoThumbnail: {
  width: '90%',
  height: 250
 },
 cardFooter: {
  flexDirection: 'row',
  padding: 15
 },
 fab: {
  position: 'absolute',
  bottom: 30,
  alignSelf: 'center',
  backgroundColor: '#6366f1',
  width: 65,
  height: 65,
  borderRadius: 32.5,
  justifyContent: 'center',
  alignItems: 'center',
  elevation: 5,
 },
 modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.5)',
  justifyContent: 'flex-end'
 },
 modalContent: {
  height: height * 0.8,
  backgroundColor: 'white',
  borderTopLeftRadius: 25,
  borderTopRightRadius: 25,
  padding: 20
 },
 closeBtn: {
  alignSelf: 'flex-end',
  marginBottom: 10
 },
 detailVideo: {
  width: '100%',
  height: 300,
  borderRadius: 15,
  backgroundColor: '#000'
 },
 detailTextContainer: {
  marginTop: 20
 },
 detailTitle: {
  fontSize: 24,
  fontWeight: 'bold'
 },
 detailDesc: {
  fontSize: 16,
  color: '#444',
  marginTop: 10
 },
 langHeader: {
  fontWeight: 'bold',
  marginTop: 15
 },
 languages: {
  color: '#6366f1',
  fontSize: 16,
  marginTop: 5
 },
 centeredOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.7)', // Darker background to focus on modal
  justifyContent: 'center',
  alignItems: 'center',
 },
 postFormContainer: {
  width: '90%',      
  maxWidth: 400,     
  maxHeight: height * 0.8, 
  backgroundColor: 'white',
  borderRadius: 25,
  padding: 20,
  elevation: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.3,
 },
 postHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 20,
 },
 modalTitle: {
  fontSize: 22,
  fontWeight: 'bold',
  color: '#333',
 },
 inputLabel: {
  fontWeight: '600',
  marginTop: 15,
  marginBottom: 2,
  color: '#555',
 },
 input: {
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 10,
  padding: 10,
  fontSize: 14,
  backgroundColor: '#fafafa',
 },
 imageUploadPlaceholder: {
  borderWidth: 2,
  borderStyle: 'dashed',
  borderColor: '#6366f1',
  borderRadius: 10,
  height: 100,
  justifyContent: 'center',
  alignItems: 'center',
  backgroundColor: '#f0f1ff',
 },
 submitBtn: {
  backgroundColor: '#6366f1',
  padding: 15,
  borderRadius: 12,
  alignItems: 'center',
  marginTop: 25,
  marginBottom: 10,
 },
 submitText: {
  color: 'white',
  fontWeight: 'bold',
  fontSize: 16,
 },
 videoPreviewContainer: {
  width: '100%',
  height: 200,
  marginTop: 15,
  position: 'relative',
 },
 previewVideo: {
  width: '100%',
  height: '100%',
  borderRadius: 15,
  backgroundColor: '#000',
 },
 deleteBadge: {
  position: 'absolute',
  top: -10,
  right: -10,
  backgroundColor: '#ff4d4d',
  width: 28,
  height: 28,
  borderRadius: 14,
  justifyContent: 'center',
  alignItems: 'center',
  elevation: 5,
  zIndex: 10,
 },
menuDots: {
  position: 'absolute',
  top: 15,
  right: 15,
  zIndex: 10,
  padding: 5,
 },
 menuOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.3)',
  justifyContent: 'center',
  alignItems: 'center',
 },
 menuContainer: {
  width: 200,
  backgroundColor: 'white',
  borderRadius: 15,
  padding: 5,
  elevation: 5,
 },
 menuOption: {
  flexDirection: 'row',
  alignItems: 'center',
  padding: 15,
  borderBottomWidth: 1,
  borderBottomColor: '#eee',
 },
 menuOptionText: {
  marginLeft: 10,
  fontSize: 16,
  fontWeight: '500',
 },
});

