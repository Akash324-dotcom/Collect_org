import 'react-native-gesture-handler';
import React, { useState, createContext, useContext, useEffect } from 'react';
import { Dimensions, StyleSheet, View, Text, TouchableOpacity, Image } from 'react-native';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { 
  createDrawerNavigator, 
  DrawerContentScrollView, 
  DrawerItemList,
  useDrawerProgress
} from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { 
  useAnimatedStyle, 
  interpolate, 
  Extrapolate, 
  withTiming 
} from 'react-native-reanimated';

// Firebase Imports
import { auth } from "./firebaseConfig";
import { onAuthStateChanged, signOut } from "firebase/auth";

// Screen Imports
import ProfileScreen from "./src/screens/ProfileScreen";
import SignupScreen from "./src/screens/SignupScreen";
import LoginScreen from "./src/screens/LoginScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import UserProfileView from "./src/screens/UserProfileView";
import Project_Showcase from "./src/screens/ProjectShowcase"; 
import EventsScreen from "./src/screens/EventsScreen";
import Dashboard from "./src/screens/Dashboard";
import Sign_Out from "./src/screens/SignOut";
import SearchScreen from './src/screens/SearchScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// --- 1. THEME CONTEXT ---
export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => { loadTheme(); }, []);

  const loadTheme = async () => {
    try {
      const storedTheme = await AsyncStorage.getItem("themeMode");
      if (storedTheme !== null) setIsDarkMode(JSON.parse(storedTheme));
    } catch (error) { console.log("Error loading theme:", error); }
  };

  const toggleTheme = async () => {
    const newValue = !isDarkMode;
    setIsDarkMode(newValue);
    await AsyncStorage.setItem("themeMode", JSON.stringify(newValue));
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

// HELPER HOOK
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    // If this triggers, useTheme was called outside of <ThemeProvider>
    return { colors: { background: '#F2F2F7', text: '#000' } }; 
  }
  return context;
};

// --- 2. ANIMATED WRAPPER ---
const AnimatedScreenWrapper = ({ children }) => {
  const progress = useDrawerProgress();

  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(progress.value, [0, 1], [1, 0.9], Extrapolate.CLAMP);
    const rotateY = interpolate(progress.value, [0, 1], [0, -10], Extrapolate.CLAMP);
    const translateX = interpolate(progress.value, [0, 1], [0, 50], Extrapolate.CLAMP);
    const borderRadius = interpolate(progress.value, [0, 1], [0, 30], Extrapolate.CLAMP);

    return {
      transform: [
        { perspective: 1000 },
        { scale: withTiming(scale) },
        { rotateY: withTiming(`${rotateY}deg`) },
        { translateX: withTiming(translateX) },
      ],
      borderRadius: withTiming(borderRadius),
      overflow: 'hidden',
    };
  });

  return (
    <Animated.View style={[{ flex: 1, backgroundColor: '#000' }, animatedStyle]}>
      {children}
    </Animated.View>
  );
};

// --- 3. CUSTOM DRAWER CONTENT ---
function CustomDrawerContent(props) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const user = auth.currentUser;
  
  const [userData, setUserData] = useState({ name: "", profileImage: null });

  useEffect(() => {
    if (!user) return;

    const { db } = require("./firebaseConfig");
    const { doc, onSnapshot } = require("firebase/firestore");

    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (snapshot) => {
      if (snapshot.exists()) {
        const fullData = snapshot.data();
        console.log("Drawer synced with Firestore:", fullData.profileImage);
        setUserData({
          name: fullData.name || user.displayName || "Creator",
          profileImage: fullData.profileImage || null 
        });
      }
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={isDarkMode ? ['#1a1a1a', '#0A0A0A'] : ['#FFFFFF', '#F2F2F7']}
        style={StyleSheet.absoluteFill}
      />

      <DrawerContentScrollView {...props} contentContainerStyle={{ paddingTop: 0 }}>
        <View style={[styles.drawerHeader, { borderBottomColor: colors.border }]}>
          {/* UPDATED: Dynamic Image using correctly mapped state key */}
          <View style={[styles.drawerAvatar, { backgroundColor: colors.primary, overflow: 'hidden' }]}>
            {userData.profileImage ? (
              <Image 
                source={{ uri: userData.profileImage }} 
                style={{ width: '100%', height: '100%' }} 
                resizeMode="cover"
              />
            ) : (
              <Ionicons name="person" size={28} color="white" />
            )}
          </View>
          
          <View style={styles.headerTextContainer}>
            <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
              {userData.name}
            </Text>
            <Text style={[styles.userEmail, { color: colors.subtext }]} numberOfLines={1}>
              {user?.email}
            </Text>
          </View>
        </View>

        <View style={styles.itemListContainer}>
           <DrawerItemList {...props} />
        </View>
      </DrawerContentScrollView>

      {/* ... rest of your footer code stays the same ... */}
      <View style={[styles.drawerFooter, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.footerAction} onPress={toggleTheme}>
          <View style={[styles.footerIconBox, { backgroundColor: isDarkMode ? '#2C2C2E' : '#E9E9EB' }]}>
            <Ionicons name={isDarkMode ? "sunny" : "moon"} size={18} color={colors.primary} />
          </View>
          <Text style={[styles.footerText, { color: colors.text }]}>Theme</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.footerAction} 
          onPress={() => props.navigation.navigate("SignOut")}
        >
          <View style={[styles.footerIconBox, { backgroundColor: '#ff444420' }]}>
            <Ionicons name="log-out-outline" size={18} color="#ff4444" />
          </View>
          <Text style={[styles.footerText, { color: "#ff4444" }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// --- 4. MAIN APP EXPORT ---
export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser && currentUser.emailVerified ? currentUser : null);
      if (initializing) setInitializing(false);
    });
    return unsubscribe;
  }, [initializing]);

  const linking = {
    prefixes: [Linking.createURL('/')],
    config: {
      screens: {
        "Main": {
          screens: { "Project Showcase": "post/:id" }
        }
      },
    },
  };

  // CHANGE: Return the Provider immediately, only hide the Navigation inside it
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        {initializing ? null : (
          <NavigationContainer linking={linking}>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              {user ? (
                <>
                  <Stack.Screen name="Main">
                    {() => (
                      <Drawer.Navigator 
                        drawerContent={(props) => <CustomDrawerContent {...props} />}
                        screenOptions={{
                          drawerType: 'slide',
                          overlayColor: 'transparent',
                          headerShown: false,
                          drawerStyle: { width: 260, backgroundColor: 'transparent' },
                          sceneContainerStyle: { backgroundColor: '#000' },
                          drawerActiveBackgroundColor: '#6366f115',
                          drawerActiveTintColor: '#6366f1',
                          drawerInactiveTintColor: '#8E8E93',
                          drawerLabelStyle: { marginLeft: -10, fontSize: 15, fontWeight: '600' },
                          drawerItemStyle: { borderRadius: 12, marginVertical: 4, marginHorizontal: 12 }
                        }}
                      >
                        <Drawer.Screen 
                          name="Project Showcase" 
                          options={{ drawerIcon: ({color}) => <Ionicons name="apps-outline" size={20} color={color} /> }}
                        >
                          {(p) => (
                            <AnimatedScreenWrapper>
                              <Project_Showcase {...p} drawerNavigation={p.navigation} />
                            </AnimatedScreenWrapper>
                          )}
                        </Drawer.Screen>

                        <Drawer.Screen 
                          name="My Profile" 
                          options={{ drawerIcon: ({color}) => <Ionicons name="person-outline" size={20} color={color} /> }}
                        >
                          {(p) => <AnimatedScreenWrapper><ProfileScreen {...p} /></AnimatedScreenWrapper>}
                        </Drawer.Screen>

                        <Drawer.Screen 
                          name="Events" 
                          options={{ drawerIcon: ({color}) => <Ionicons name="calendar-outline" size={20} color={color} /> }}
                        >
                          {(p) => <AnimatedScreenWrapper><EventsScreen {...p} /></AnimatedScreenWrapper>}
                        </Drawer.Screen>

                        <Drawer.Screen 
                          name="Dashboard" 
                          options={{ drawerIcon: ({color}) => <Ionicons name="stats-chart-outline" size={20} color={color} /> }}
                        >
                          {(p) => <AnimatedScreenWrapper><Dashboard {...p} /></AnimatedScreenWrapper>}
                        </Drawer.Screen>

                        <Drawer.Screen 
                          name="SignOut" 
                          component={Sign_Out}
                          options={{
                            drawerItemStyle: { display: 'none' }
                          }}
                        />
                      </Drawer.Navigator>
                    )}
                  </Stack.Screen>

                  <Stack.Screen name="Search" component={SearchScreen} />
                  <Stack.Screen name="UserProfileView" component={UserProfileView} />
                </>
              ) : (
                <>
                  <Stack.Screen name="Welcome" component={WelcomeScreen}/>
                  <Stack.Screen name="Signup" component={SignupScreen} />
                  <Stack.Screen name="Login" component={LoginScreen} />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        )}
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  drawerHeader: { padding: 24, paddingTop: 60, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, marginBottom: 10 },
  drawerAvatar: { width: 52, height: 52, borderRadius: 16, justifyContent: 'center', alignItems: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 },
  headerTextContainer: { marginLeft: 14, flex: 1 },
  userName: { fontSize: 17, fontWeight: '900', letterSpacing: -0.4 },
  userEmail: { fontSize: 12, opacity: 0.6, marginTop: 2 },
  itemListContainer: { marginTop: 10 },
  drawerFooter: { padding: 20, paddingBottom: 40, borderTopWidth: 1 },
  footerAction: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  footerIconBox: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  footerText: { fontSize: 14, fontWeight: '700' },
});