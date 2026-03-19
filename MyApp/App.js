import 'react-native-gesture-handler';
import React, { useState, createContext, useContext } from 'react';
import * as Linking from 'expo-linking';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import ProfileScreen from "./src/screens/ProfileScreen";
import SignupScreen from "./src/screens/SignupScreen";
import LoginScreen from "./src/screens/LoginScreen";
import WelcomeScreen from "./src/screens/WelcomeScreen";
import UserProfileView from "./src/screens/UserProfileView";
import Project_Showcase from "./src/screens/ProjectShowcase"; // Import the separated screen
import EventsScreen from "./src/screens/EventsScreen";
import Dashboard from "./src/screens/Dashboard";

const Stack = createNativeStackNavigator();
const drawer = createDrawerNavigator();

// --- 1. THEME CONTEXT ---
const ThemeContext = createContext();

const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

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

// --- MAIN APP EXPORT ---
export default function App() {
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

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <NavigationContainer linking={linking}>
          <Stack.Navigator initialRouteName="Welcome" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Welcome" component={WelcomeScreen}/>
            <Stack.Screen name="Signup" component={SignupScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />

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