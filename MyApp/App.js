import 'react-native-gesture-handler';
import React, { useState, createContext, useContext, useEffect } from 'react';
import { Dimensions } from 'react-native';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Firebase Imports
import { auth } from "./firebaseConfig";
import { onAuthStateChanged } from "firebase/auth";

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
import SearchScreen  from './src/screens/SearchScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

// --- 1. THEME CONTEXT ---
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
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

// --- 2. MAIN APP EXPORT ---
export default function App() {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // If user exists and is verified, we log them in
      if (currentUser && currentUser.emailVerified) {
        setUser(currentUser);
      } else {
        setUser(null);
      }
      if (initializing) setInitializing(false);
    });
    return unsubscribe;
  }, [initializing]);

  const linking = {
    prefixes: [Linking.createURL('/')],
    config: {
      screens: {
        "Main": {
          screens: {
            "Project Showcase": "post/:id",
          }
        }
      },
    },
  };

  if (initializing) return null; 

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <NavigationContainer linking={linking}>
          <Stack.Navigator screenOptions={{ headerShown: false }}>
            {user ? (
              // --- APP FLOW (USER LOGGED IN) ---
              <>
                <Stack.Screen name="Main">
                  {() => (
                    <Drawer.Navigator 
                      initialRouteName="Project Showcase"
                      screenOptions={{
                        headerShown: false,
                        drawerStyle: { width: 240 },
                      }}
                    >
                      <Drawer.Screen name="Project Showcase" component={Project_Showcase} />
                      <Drawer.Screen name="My Profile" component={ProfileScreen} />
                      <Drawer.Screen name="Events" component={EventsScreen} />
                      <Drawer.Screen name="Dashboard" component={Dashboard} />
                      <Drawer.Screen name="Sign Out" component={Sign_Out} />
                      <Drawer.Screen 
                        name="Search" 
                        component={SearchScreen}
                        options={{ drawerItemStyle: { display: 'none' } }}
                      />
                    </Drawer.Navigator>
                  )}
                </Stack.Screen>

                <Stack.Screen name="Search" component={SearchScreen} />
                <Stack.Screen name="UserProfileView" component={UserProfileView} />
              </>
            ) : (
              // --- AUTH FLOW (USER LOGGED OUT) ---
              <>
                <Stack.Screen name="Welcome" component={WelcomeScreen}/>
                <Stack.Screen name="Signup" component={SignupScreen} />
                <Stack.Screen name="Login" component={LoginScreen} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
