// import React, { useState, useEffect } from 'react';
// import { 
//   View, 
//   Text, 
//   ScrollView, 
//   StyleSheet,
//   ActivityIndicator, 
//   TouchableOpacity,
//   Linking, 
//   Platform
// } from 'react-native';
// import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
// import { LinearGradient } from 'expo-linear-gradient';
// import LottieView from 'lottie-react-native';
// import Svg, { Path, Rect } from 'react-native-svg';
// import { Ionicons } from '@expo/vector-icons';
// import { useTheme } from "../../App"; 

// const InteractiveCard = ({ children, hoverTheme, style, isAppDark, onPress }) => {
//   const [isHovered, setIsHovered] = useState(false);

//   const getBackground = () => {
//     if (!isHovered) return isAppDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.03)'; 
//     if (hoverTheme === 'green') return '#40A871';
//     if (hoverTheme === 'black') return '#000000';
//     if (hoverTheme === 'white') return '#FFFFFF';
//     return '#444';
//   };

//   const getBorder = () => {
//     if (!isHovered) return isAppDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)';
//     return '#6366f1';
//   };

//   return (
//     <TouchableOpacity
//       activeOpacity={onPress ? 0.8 : 1}
//       onPress={onPress}
//       onMouseEnter={() => setIsHovered(true)}
//       onMouseLeave={() => setIsHovered(false)}
//       style={[
//         style,
//         {
//           backgroundColor: getBackground(),
//           borderColor: getBorder(),
//           transform: isHovered ? [{ scale: 1.03 }] : [{ scale: 1 }],
//           ...(Platform.OS === 'web' && { 
//             transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
//             cursor: onPress ? 'pointer' : 'default' 
//           }),
//         }
//       ]}
//     >
//       {typeof children === 'function' ? children(isHovered) : children}
//     </TouchableOpacity>
//   );
// };

// const EventsScreen = ({ navigation }) => {
//   const { colors, isDarkMode, toggleTheme } = useTheme();
//   const [weather, setWeather] = useState(null);
//   const [loading, setLoading] = useState(true);
  
//   // LUMA STATE
//   const [nextEvent, setNextEvent] = useState({ title: 'Upcoming...', date: 'Checking dates', link: null });

//   const GEONAMES_USERNAME = 'msajan'; 
//   const HALIFAX_LAT = '44.6488'; 
//   const HALIFAX_LNG = '-63.51171'; 
//   const LUMA_ICS_URL = 'https://api2.luma.com/ics/get?entity=calendar&id=cal-VLkFm9DKIHxx0HF';

//   const formatIcsDate = (icsDate) => {
//     if (!icsDate) return "Date TBD";
//     try {
//       const year = icsDate.substring(0, 4);
//       const month = parseInt(icsDate.substring(4, 6)) - 1;
//       const day = icsDate.substring(6, 8);
//       const hour = icsDate.substring(9, 11);
//       const min = icsDate.substring(11, 13);
      
//       const dateObj = new Date(Date.UTC(year, month, day, hour, min));
      
//       return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + 
//              ' • ' + 
//              dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
//     } catch (e) {
//       return "Coming Soon";
//     }
//   };

//   useEffect(() => {
//     fetch(`http://api.geonames.org/findNearByWeatherJSON?lat=${HALIFAX_LAT}&lng=${HALIFAX_LNG}&username=${GEONAMES_USERNAME}`)
//       .then((res) => res.json())
//       .then((data) => {
//         if (data.weatherObservation) setWeather(data.weatherObservation);
//         setLoading(false);
//       })
//       .catch(() => setLoading(false));

//     fetch(LUMA_ICS_URL)
//       .then(res => res.text())
//       .then(text => {
//         // Split into individual event blocks
//         const events = text.split('BEGIN:VEVENT').slice(1); 
//         const now = new Date();
        
//         const futureEvents = events.map(block => {
//           const summary = block.match(/SUMMARY:(.*)/)?.[1]?.trim() || "Next Event";
//           const dtStart = block.match(/DTSTART:(.*)/)?.[1]?.trim() || "";
//           const rawLink = block.match(/https:\/\/luma\.com\/[a-zA-Z0-9]{8}/)?.[0] || null;

//           const link = rawLink ? rawLink.trim() : null;
          
//           // Parse the date to check if it's in the future
//           const year = dtStart.substring(0, 4);
//           const month = parseInt(dtStart.substring(4, 6)) - 1;
//           const day = dtStart.substring(6, 8);
//           const hour = dtStart.substring(9, 11);
//           const dateObj = new Date(Date.UTC(year, month, day, hour));
          
//           return { title: summary, dateObj, dtStart, link };
//         }).filter(e => e.dateObj > now) // Only future events
//           .sort((a, b) => a.dateObj - b.dateObj); // Closest first

//         if (futureEvents.length > 0) {
//           setNextEvent({
//             title: futureEvents[0].title,
//             date: formatIcsDate(futureEvents[0].dtStart),
//             link: futureEvents[0].link
//           });
//         } else {
//           setNextEvent({ title: "No Upcoming Events", date: "Check back later" });
//         }
//       });
//     }, []);

//   const weatherAnimations = {
//     clearDay: require('../../assets/sunny.json'),
//     clearNight: require('../../assets/Weather-night.json'),
//     clouds: require('../../assets/clouds.json'),
//     rain: require('../../assets/rain.json'),
//     snow: require('../../assets/Snowflakes.json'),
//     thunder: require('../../assets/Weather-storm.json')
//   };

//   const weatherTheme = {
//     colors: isDarkMode ? ['#0f0f0f', '#1a1a1a'] : ['#f0f0f0', '#e0e0e0'],
//     animation: require('../../assets/clouds.json'), 
//   };

//   const handleLinking = (url) => {
//     Linking.canOpenURL(url).then(supported => {
//       if (supported) {
//         Linking.openURL(url);
//       } else {
//         alert("Can't open the URL");
//       }
//     });
//   };

//   return (
//     <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
//       {/* HEADER */}
//       <View style={[styles.header, { borderBottomColor: colors.border }]}>
//         <TouchableOpacity onPress={() => navigation?.openDrawer()}>
//           <View style={styles.menuIconContainer}>
//            <Ionicons name="menu-outline" size={30} color={colors.text} />
//           </View>
//         </TouchableOpacity>

//         <View style={styles.logoContainer}>
//           <Svg width="120" height="40" viewBox="0 0 550 130">
//             <Path fill={colors.text} d="M8.4,71.43c0-24.46,19.43-43.37,44.15-43.37,15.66,0,29.05,7.21,36.68,19.58.87,1.42.42,3.28-.99,4.15l-5.11,3.14c-1.66,1.02-3.86.33-4.59-1.47-3.66-9.04-12.37-16.12-27.04-16.12-16.91,0-29.31,13.17-29.31,34.1s10.38,34.23,30.44,34.23c14.72,0,22.51-7.61,25.6-15.63.72-1.87,2.93-2.65,4.64-1.6l5.02,3.08c1.42.87,1.87,2.73,1,4.14-7.29,11.76-21.13,19.15-36.25,19.15-25.33,0-44.24-19.08-44.24-43.37Z" />
//             <Path fill={colors.text} d="M87.23,71.58c0-24.37,18.91-43.37,44.24-43.37s44.24,19,44.24,43.37-18.91,43.37-44.24,43.37-44.24-19-44.24-43.37ZM131.47,102.8c17.68,0,25.45-16.78,25.45-31.22s-6.16-31.22-25.45-31.22c-18.22,0-25.45,16.78-25.45,31.22s7.43,31.22,25.45,31.22Z" />
//             <Path fill={colors.text} d="M368.92,28.22c16.4,0,29.79,6.62,37.36,18.81.94,1.52.49,3.52-1,4.51l-16.2,10.8c-1.92,1.28-4.51.37-5.26-1.81-1.94-5.73-6.05-10.42-14.31-10.42-11.63,0-14.66,12.38-14.66,21.4,0,9.8,2.6,21.57,15.01,21.57,8.31,0,11.88-5.49,13.54-10.71.72-2.26,3.4-3.19,5.34-1.83l16.36,11.46c1.84,1.29,2.31,3.85,1.01,5.68-7.5,10.58-20.72,17.19-37.12,17.19-26.71,0-45.62-18.74-45.62-43.37s18.65-43.28,45.54-43.28Z" />
//             <Path fill={colors.text} d="M409.58,29.87V13.77c0-1.45,1.17-2.62,2.62-2.62h26.08c1.45,0,2.62,1.17,2.62,2.62v17.85c0,2.72,2.21,4.93,4.93,4.93h17.31c1.32,0,2.4,1.07,2.4,2.4v21.4c0,1.32-1.07,2.4-2.4,2.4h-21.02v12.84c0,8.33,4.16,11.02,10.58,11.02,3.7,0,7.45-.59,10.82-1.57,1.89-.55,3.81.79,3.94,2.76l1.33,19.82c.09,1.31-.67,2.53-1.87,3.05-5.06,2.19-13.64,4.22-22.1,4.22-19.86,0-35.13-8.85-35.13-33.74v-25.07l-.09-26.19Z" />
//             <Path fill="#6366f1" d="M481.92,93.62c6.07,0,10.67,4.77,10.67,10.67s-4.6,10.58-10.67,10.58-10.58-4.68-10.58-10.58,4.51-10.67,10.58-10.67Z" />
//             <Path fill={colors.text} d="M278.22,28.13c20.47,0,41.63,12.84,41.63,40.68,0,1.97-.11,4.06-.33,6.2-.2,2-1.9,3.51-3.91,3.51h-52.74c0,8.51,5.71,19.23,18.39,19.23,8.98,0,14.63-7.27,17.4-13.19.69-1.48,2.6-1.9,3.83-.82l14.77,12.99c-6.33,10.06-19.43,18.13-36.34,18.13-26.46,0-44.76-18.04-44.76-43.37s17-43.37,42.07-43.37ZM266.16,61.29h25.12c1.88,0,3.32-1.69,2.99-3.55-1.02-5.74-4.67-14.06-15.27-14.06-11.47,0-14.93,8.4-15.84,14.11-.29,1.84,1.14,3.5,3,3.5Z" />
//             <Rect fill={colors.text} x="179.88" y="13.52" width="22.2" height="99.61" rx="3.55" />
//             <Rect fill={colors.text} x="210.03" y="13.52" width="22.2" height="99.61" rx="3.55" />
//           </Svg>
//         </View>

//         <TouchableOpacity onPress={toggleTheme}>
//           <Ionicons name={isDarkMode ? "sunny" : "moon"} size={26} color={colors.primary} />
//         </TouchableOpacity>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
//         {/* HERO WEATHER SECTION */}
//         <View style={[styles.heroContainer, { borderColor: colors.border }]}>
//           <LinearGradient colors={weatherTheme.colors} style={StyleSheet.absoluteFill} />
          
//           <View style={styles.lottieWrapper}>
//             <LottieView
//               source={weatherTheme.animation}
//               autoPlay
//               loop
//               style={styles.backgroundLottie}
//               resizeMode="cover"
//             />
//           </View>

//           <View style={styles.cardsRow}>
//             {/* DYNAMIC NEXT EVENT CARD */}
//             <InteractiveCard 
//               hoverTheme="green" 
//               isAppDark={isDarkMode} 
//               style={styles.squareCard}
//               onPress={() => nextEvent.link && handleLinking(nextEvent.link)}
//             >
//               {(isHovered) => (
//                 <View style={styles.cardInternal}>
//                   <Text style={[styles.eyebrow, isHovered && {color: '#fff'}]}>NEXT EVENT</Text>
//                   <Text 
//                     numberOfLines={2}
//                     style={[styles.cardTitle, {color: isDarkMode || isHovered ? '#fff' : '#000'}]}
//                   >
//                     {nextEvent.title}
//                   </Text>
//                   <Text style={[styles.cardSub, {color: isDarkMode || isHovered ? '#fff' : '#515050', opacity: 0.7}]}>
//                     {nextEvent.date}
//                   </Text>
//                   <Text style={[styles.cardSub, {color: isDarkMode || isHovered ? '#fff' : '#515050', opacity: 0.7, marginTop: 8}]}>
//                     Click to register
//                   </Text>
//                 </View>
//               )}
//             </InteractiveCard>

//             <InteractiveCard hoverTheme="black" isAppDark={isDarkMode} style={styles.squareCard}>
//               {(isHovered) => (
//                 <View style={[styles.cardInternal, {alignItems: 'center'}]}>
//                   <Text style={[styles.eyebrow, isHovered && {color: '#40A871'}]}>HALIFAX LIVE</Text>
//                   {loading ? (
//                     <ActivityIndicator color="#40A871" style={{marginTop: 10}} />
//                   ) : (
//                     <>
//                       <Text style={[styles.tempText, {color: isDarkMode || isHovered ? '#fff' : '#000'}]}>
//                         {Math.round(weather?.temperature || 0)}°
//                       </Text>
//                       <Text style={[styles.conditionText, isHovered && {color: '#40A871'}]}>
//                         {weather?.clouds || "Clear"}
//                       </Text>
//                     </>
//                   )}
//                 </View>
//               )}
//             </InteractiveCard>
//           </View>
//         </View>

//         {/* JOIN THE MOVEMENT CARD */}
//         <InteractiveCard 
//           hoverTheme="white" 
//           isAppDark={isDarkMode} 
//           style={[styles.wideCard, {backgroundColor: colors.card, borderColor: colors.border}]} 
//           onPress={() => handleLinking('https://luma.com/CollectHalifax')}
//         >
//           {(isHovered) => (
//             <View style={styles.wideCardContent}>
//               <View style={{ flex: 1, paddingRight: 10 }}>
//                 <Text style={[styles.wideTitle, {color: isDarkMode && !isHovered ? '#fff' : '#000'}]}>Join the Movement</Text>
//                 <Text style={[styles.wideSub, {color: isDarkMode && !isHovered ? '#666' : '#333'}]}>A community of creators in Halifax.</Text>
//               </View>
//               <View style={[styles.circleBtn, {backgroundColor: isDarkMode && !isHovered ? '#fff' : '#000'}]}>
//                 <Text style={{color: isDarkMode && !isHovered ? '#000' : '#fff', fontWeight: 'bold'}}>→</Text>
//               </View>
//             </View>
//           )}
//         </InteractiveCard>
//         <InteractiveCard 
//           hoverTheme="white" 
//           isAppDark={isDarkMode} 
//           style={[styles.wideCard, {backgroundColor: colors.card, borderColor: colors.border}]} 
//           onPress={() => handleLinking('https://www.collecthalifax.org/demo-day')}
//         >
//           {(isHovered) => (
//             <View style={styles.wideCardContent}>
//               <View style={{ flex: 1, paddingRight: 10 }}>
//                 <Text style={[styles.wideTitle, {color: isDarkMode && !isHovered ? '#fff' : '#000'}]}>Browse Demo Day</Text>
//                 <Text style={[styles.wideSub, {color: isDarkMode && !isHovered ? '#666' : '#333'}]}>Showcase of innovative projects. Let the explorers and entrepreneurs explore who you are.</Text>
//               </View>
//               <View style={[styles.circleBtn, {backgroundColor: isDarkMode && !isHovered ? '#fff' : '#000'}]}>
//                 <Text style={{color: isDarkMode && !isHovered ? '#000' : '#fff', fontWeight: 'bold'}}>→</Text>
//               </View>
//             </View>
//           )}
//         </InteractiveCard>

//         <View style={styles.footer}>
//             <Text style={[styles.footerText, {color: colors.subtext}]}>© 2026 COLLECT HALIFAX</Text>
//         </View>

//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   header: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     padding: 30,
//     alignItems: 'center',
//     borderBottomWidth: 0,
//   },
//   menuIconContainer: { gap: 6 },
//   menuBar: { width: 25, height: 2, borderRadius: 2 },
//   scrollContent: { paddingHorizontal: 20 },
//   heroContainer: {
//     height: 320,
//     borderRadius: 32,
//     overflow: 'hidden',
//     position: 'relative',
//     borderWidth: 1,
//   },
//   lottieWrapper: {
//     ...StyleSheet.absoluteFillObject,
//     opacity: 0.4,
//   },
//   backgroundLottie: { width: '100%', height: '100%' },
//   cardsRow: {
//     flex: 1,
//     flexDirection: 'row',
//     padding: 20,
//     gap: 15,
//     zIndex: 10,
//     alignItems: 'center'
//   },
//   squareCard: {
//     flex: 1,
//     height: 200,
//     borderRadius: 24,
//     padding: 20,
//     borderWidth: 1,
//     justifyContent: 'center',
//   },
//   wideCard: {
//     marginTop: 20,
//     borderRadius: 24,
//     padding: 30,
//     borderWidth: 1,
//   },
//   wideCardContent: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center'
//   },
//   cardInternal: { flex: 1, justifyContent: 'center' },
//   eyebrow: { color: '#40A871', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
//   cardTitle: { fontSize: 22, fontWeight: '900', marginTop: 8 },
//   cardSub: { fontSize: 13, marginTop: 4 },
//   tempText: { fontSize: 52, fontWeight: '200', marginVertical: 2 },
//   conditionText: { color: '#888', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
//   wideTitle: { fontSize: 20, fontWeight: '800' },
//   wideSub: { fontSize: 14, marginTop: 4 },
//   circleBtn: { 
//     width: 45, height: 45, borderRadius: 25, 
//     justifyContent: 'center', alignItems: 'center' 
//   },
//   footer: { marginTop: 40, paddingBottom: 40, alignItems: 'center' },
//   footerText: { fontSize: 10, fontWeight: '700', letterSpacing: 1 }
// });

// export default EventsScreen;

import React, { useState, useEffect, useMemo } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet,
  ActivityIndicator, 
  TouchableOpacity,
  Linking, 
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from "../../App"; 

const InteractiveCard = ({ children, hoverTheme, style, isAppDark, onPress }) => {
  const [isHovered, setIsHovered] = useState(false);
  const getBackground = () => {
    if (!isHovered) return isAppDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.03)'; 
    if (hoverTheme === 'green') return '#40A871';
    if (hoverTheme === 'black') return '#000000';
    if (hoverTheme === 'white') return '#FFFFFF';
    return '#444';
  };
  const getBorder = () => {
    if (!isHovered) return isAppDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.1)';
    return '#6366f1';
  };
  return (
    <TouchableOpacity
      activeOpacity={onPress ? 0.8 : 1}
      onPress={onPress}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={[style, { backgroundColor: getBackground(), borderColor: getBorder(), transform: isHovered ? [{ scale: 1.03 }] : [{ scale: 1 }], ...(Platform.OS === 'web' && { transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)', cursor: onPress ? 'pointer' : 'default' }) }]}
    >
      {typeof children === 'function' ? children(isHovered) : children}
    </TouchableOpacity>
  );
};

const EventsScreen = ({ navigation }) => {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nextEvent, setNextEvent] = useState({ title: 'Upcoming...', date: 'Checking dates', link: null });

  // --- CONFIG ---
  const GEONAMES_USERNAME = 'msajan'; 
  const HALIFAX_LAT = '44.6488'; 
  const HALIFAX_LNG = '-63.51171'; 
  const LUMA_ICS_URL = 'https://api2.luma.com/ics/get?entity=calendar&id=cal-VLkFm9DKIHxx0HF';

  const formatIcsDate = (icsDate) => {
    if (!icsDate) return "Date TBD";
    try {
      const year = icsDate.substring(0, 4);
      const month = parseInt(icsDate.substring(4, 6)) - 1;
      const day = icsDate.substring(6, 8);
      const hour = icsDate.substring(9, 11);
      const min = icsDate.substring(11, 13);
      
      const dateObj = new Date(Date.UTC(year, month, day, hour, min));
      
      return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + 
             ' • ' + 
             dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    } catch (e) {
      return "Coming Soon";
    }
  };

  const weatherVisuals = useMemo(() => {
    // 1. Capture the raw string from the API
    const rawCondition = weather?.clouds?.toLowerCase() || "";
    const hour = new Date().getHours();
    const isNight = hour >= 20 || hour <= 6;

    console.log("GeoNames Raw Condition:", rawCondition);

    let animation = require('../../assets/clouds.json');
    let gradient = isDarkMode ? ['#0f0f0f', '#1a1a1a'] : ['#f0f0f0', '#e0e0e0'];

    if (
      rawCondition.includes('clear') || 
      rawCondition.includes('sunny') ||  
      rawCondition === ''
    ) {
      animation = isNight ? require('../../assets/Weather-night.json') : require('../../assets/sunny.json');
      if (!isDarkMode) gradient = ['#4facfe', '#00f2fe']; 
    } 
    else if (rawCondition.includes('rain') || rawCondition.includes('drizzle') || rawCondition.includes('showers')) {
      animation = require('../../assets/rain.json');
      if (!isDarkMode) gradient = ['#667eea', '#764ba2'];
    } 
    else if (rawCondition.includes('overcast') || rawCondition.includes('clouds')) {
      animation = require('../../assets/clouds.json');
      if (!isDarkMode) {
        gradient = rawCondition.includes('overcast') 
          ? ['#bdc3c7', '#8e9eab'] 
          : ['#e6e9f0', '#eef1f5'];
      }
    }
    else if (rawCondition.includes('snow') || rawCondition.includes('ice') || rawCondition.includes('sleet') || rawCondition.includes('n/a') || rawCondition.includes('flurries')) {
      animation = require('../../assets/Snowflakes.json');
      if (!isDarkMode) gradient = ['#EAEAEA', '#DBDBDB'];
    } 
    else if (rawCondition.includes('thunder') || rawCondition.includes('storm')) {
      animation = require('../../assets/Weather-storm.json');
      if (!isDarkMode) gradient = ['#1e3c72', '#2a5298'];
    }

    return { animation, gradient, rawCondition };
  }, [weather, isDarkMode]);

  useEffect(() => {
    // Fetch Weather
    fetch(`http://api.geonames.org/findNearByWeatherJSON?lat=${HALIFAX_LAT}&lng=${HALIFAX_LNG}&username=${GEONAMES_USERNAME}`)
      .then(res => res.json())
      .then(data => {
        if (data.weatherObservation) setWeather(data.weatherObservation);
        setLoading(false);
      })
      .catch(() => setLoading(false));

    fetch(LUMA_ICS_URL)
      .then(res => res.text())
      .then(text => {
        const events = text.split('BEGIN:VEVENT').slice(1); 
        const now = new Date();
        
        const futureEvents = events.map(block => {
          const summary = block.match(/SUMMARY:(.*)/)?.[1]?.trim() || "Next Event";
          const dtStart = block.match(/DTSTART:(.*)/)?.[1]?.trim() || "";
          const rawLink = block.match(/https:\/\/luma\.com\/[a-zA-Z0-9]{8}/)?.[0] || null;

          const link = rawLink ? rawLink.trim() : null;
          
          const year = dtStart.substring(0, 4);
          const month = parseInt(dtStart.substring(4, 6)) - 1;
          const day = dtStart.substring(6, 8);
          const hour = dtStart.substring(9, 11);
          const dateObj = new Date(Date.UTC(year, month, day, hour));
          
          return { title: summary, dateObj, dtStart, link };
        }).filter(e => e.dateObj > now)
          .sort((a, b) => a.dateObj - b.dateObj); 

        if (futureEvents.length > 0) {
          setNextEvent({
            title: futureEvents[0].title,
            date: formatIcsDate(futureEvents[0].dtStart),
            link: futureEvents[0].link
          });
        } else {
          setNextEvent({ title: "No Upcoming Events", date: "Check back later" });
        }
      });
    }, []);

    const handleLinking = (url) => {
      Linking.canOpenURL(url).then(supported => {
        if (supported) {
          Linking.openURL(url);
        } else {
          alert("Can't open the URL");
        }
      });
    };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* HEADER */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation?.openDrawer()}>
          <View style={styles.menuIconContainer}>
            <Ionicons name="menu-outline" size={30} color={colors.text} />
           </View>
        </TouchableOpacity>
        <View style={styles.logoContainer}>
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
        </View>
        <TouchableOpacity onPress={toggleTheme}>
          <Ionicons name={isDarkMode ? "sunny" : "moon"} size={26} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* HERO WEATHER SECTION */}
        <View style={[styles.heroContainer, { borderColor: colors.border }]}>
          <LinearGradient colors={weatherVisuals.gradient} style={StyleSheet.absoluteFill} />
          <View style={styles.lottieWrapper}>
            <LottieView
              key={weatherVisuals.animation}
              source={weatherVisuals.animation}
              autoPlay
              loop
              style={styles.backgroundLottie}
              resizeMode="cover"
            />
          </View>
          <View style={styles.cardsRow}>
            <InteractiveCard 
              hoverTheme="green" 
              isAppDark={isDarkMode} 
              style={styles.squareCard}
              onPress={() => nextEvent.link && handleLinking(nextEvent.link)}
            >
              {(isHovered) => (
                <View style={styles.cardInternal}>
                  <Text style={[styles.eyebrow, isHovered && {color: '#fff'}]}>NEXT EVENT</Text>
                  <Text 
                    numberOfLines={2}
                    style={[styles.cardTitle, {color: isDarkMode || isHovered ? '#fff' : '#000'}]}
                  >
                    {nextEvent.title}
                  </Text>
                  <Text style={[styles.cardSub, {color: isDarkMode || isHovered ? '#fff' : '#515050', opacity: 0.7}]}>
                    {nextEvent.date}
                  </Text>
                  <Text style={[styles.cardSub, {color: isDarkMode || isHovered ? '#fff' : '#515050', opacity: 0.7, marginTop: 8}]}>
                    Click to register
                  </Text>
                </View>
              )}
            </InteractiveCard>

            <InteractiveCard hoverTheme="black" isAppDark={isDarkMode} style={styles.squareCard}>
              {(isHovered) => (
                <View style={[styles.cardInternal, {alignItems: 'center'}]}>
                  <Text style={[styles.eyebrow, isHovered && {color: '#40A871'}]}>HALIFAX LIVE</Text>
                  {loading ? <ActivityIndicator color="#40A871" style={{marginTop: 10}} /> : (
                    <>
                      <Text style={[styles.tempText, {color: isDarkMode || isHovered ? '#fff' : '#000'}]}>{Math.round(weather?.temperature || 0)}°</Text>
                      <Text style={[styles.conditionText, isHovered && {color: '#40A871'}]}>{weather?.clouds || "Clear"}</Text>
                    </>
                  )}
                </View>
              )}
            </InteractiveCard>
          </View>
        </View>

        {/* OTHER CARDS */}
        <InteractiveCard hoverTheme="white" isAppDark={isDarkMode} style={[styles.wideCard, {backgroundColor: colors.card, borderColor: colors.border}]} onPress={() => Linking.openURL('https://luma.com/CollectHalifax')}>
          <View style={styles.wideCardContent}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.wideTitle, {color: isDarkMode ? '#fff' : '#000'}]}>Join the Movement</Text>
              <Text style={[styles.wideSub, {color: isDarkMode ? '#aaa' : '#666'}]}>A community of creators in Halifax.</Text>
            </View>
            <View style={[styles.circleBtn, {backgroundColor: isDarkMode ? '#fff' : '#000'}]}><Text style={{color: isDarkMode ? '#000' : '#fff'}}>→</Text></View>
          </View>
        </InteractiveCard>
        <InteractiveCard 
          hoverTheme="white" 
          isAppDark={isDarkMode} 
          style={[styles.wideCard, {backgroundColor: colors.card, borderColor: colors.border}]} 
          onPress={() => handleLinking('https://www.collecthalifax.org/demo-day')}
        >
          {(isHovered) => (
            <View style={styles.wideCardContent}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={[styles.wideTitle, {color: isDarkMode && !isHovered ? '#fff' : '#000'}]}>Browse Demo Day</Text>
                <Text style={[styles.wideSub, {color: isDarkMode && !isHovered ? '#aaa' : '#666'}]}>Showcase of innovative projects. Let the explorers and entrepreneurs explore who you are.</Text>
              </View>
              <View style={[styles.circleBtn, {backgroundColor: isDarkMode && !isHovered ? '#fff' : '#000'}]}>
                <Text style={{color: isDarkMode && !isHovered ? '#000' : '#fff', fontWeight: 'bold'}}>→</Text>
              </View>
            </View>
          )}
        </InteractiveCard>

        <View style={styles.footer}>
          <Text style={[styles.footerText, {color: colors.subtext}]}>© 2026 COLLECT HALIFAX</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 30, alignItems: 'center' },
  scrollContent: { paddingHorizontal: 20 },
  heroContainer: { height: 320, borderRadius: 32, overflow: 'hidden', position: 'relative', borderWidth: 1 },
  lottieWrapper: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
  backgroundLottie: { width: '100%', height: '100%' },
  cardsRow: { flex: 1, flexDirection: 'row', padding: 20, gap: 15, zIndex: 10, alignItems: 'center' },
  squareCard: { flex: 1, height: 200, borderRadius: 24, padding: 20, borderWidth: 1, justifyContent: 'center' },
  wideCard: { marginTop: 20, borderRadius: 24, padding: 30, borderWidth: 1 },
  wideCardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardInternal: { flex: 1, justifyContent: 'center' },
  eyebrow: { color: '#40A871', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  cardTitle: { fontSize: 22, fontWeight: '900', marginTop: 8 },
  cardSub: { fontSize: 13, marginTop: 4 },
  tempText: { fontSize: 52, fontWeight: '200' },
  conditionText: { color: '#888', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  wideTitle: { fontSize: 20, fontWeight: '800' },
  wideSub: { fontSize: 14, marginTop: 4 },
  circleBtn: { width: 45, height: 45, borderRadius: 25, justifyContent: 'center', alignItems: 'center' },
  footer: { marginTop: 40, paddingBottom: 40, alignItems: 'center' },
  footerText: { fontSize: 10, fontWeight: '700', letterSpacing: 1 }
});

export default EventsScreen;