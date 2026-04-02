// import React, {useState} from "react";
// import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Image, Pressable, TouchableWithoutFeedback } from "react-native";
// import { Video, ResizeMode, Audio } from "expo-av";
// import { Ionicons } from "@expo/vector-icons";

// import Animated, { 
//   useSharedValue, 
//   useAnimatedStyle, 
//   withSpring,
//   withSequence, 
//   withTiming
// } from "react-native-reanimated";

// const { width } = Dimensions.get('window');

// export default function ProjectCard({
//   item,
//   colors,
//   onPress,
//   onUserPress,
//   showActions = false,
//   liked = false,
//   likeCount = 0,
//   onLike,
//   onShare,
//   onComment,
//   showMenu = false,
//   onMenuPress,
//   disableAutoPlay = false,
// }) {

//   const [isPlaying, setIsPlaying] = React.useState(false);

//   // ✅ DOUBLE TAP
//   const lastTap = React.useRef(null);
//   const bigHeartScale = useSharedValue(0);
//   const bigHeartOpacity = useSharedValue(0);
  
//   // --- ANIMATION SHARED VALUES ---
//   const scale = useSharedValue(1);
//   const opacity = useSharedValue(1);
//   const borderOpacity = useSharedValue(0.1);
//   const borderWidth = useSharedValue(1);
  
//   const heartScale = useSharedValue(1);
//   const commentValue = useSharedValue(1);
//   const shareTranslateX = useSharedValue(0);
//   const shareTranslateY = useSharedValue(0);
//   const shareOpacity = useSharedValue(1);

//   // --- ANIMATED STYLES ---
//   const animatedCardStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: scale.value }],
//     opacity: opacity.value,
//     borderWidth: borderWidth.value,
//     borderColor: `rgba(0, 0, 0, ${borderOpacity.value})`,
//   }));

//   const animatedHeartStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: heartScale.value }],
//   }));

//   const animatedCommentStyle = useAnimatedStyle(() => ({
//     transform: [
//       { scale: commentValue.value },
//       { rotate: `${(commentValue.value - 1) * 45}deg` }
//     ],
//   }));

//   const animatedShareStyle = useAnimatedStyle(() => ({
//     opacity: shareOpacity.value,
//     transform: [
//       { translateX: shareTranslateX.value },
//       { translateY: shareTranslateY.value },
//     ],
//   }));

//   // ✅ BIG HEART STYLE
//   const animatedBigHeartStyle = useAnimatedStyle(() => ({
//     transform: [{ scale: bigHeartScale.value }],
//     opacity: bigHeartOpacity.value,
//   }));

//   // --- INTERACTION HANDLERS ---
//   const handlePressIn = () => {
//     scale.value = withSpring(0.97, { damping: 15 });
//     opacity.value = withSpring(0.9);
//     borderWidth.value = withTiming(2, { duration: 100 });
//     borderOpacity.value = withTiming(1, { duration: 100 });
//   };

//   const handlePressOut = () => {
//     scale.value = withSpring(1);
//     opacity.value = withSpring(1);
//     borderWidth.value = withSpring(1);
//     borderOpacity.value = withSpring(0.1);
//   };

//   const handleLikePress = () => {
//     heartScale.value = withSequence(
//       withTiming(1.4, { duration: 100 }),
//       withSpring(1, { damping: 10, stiffness: 100 })
//     );
//     onLike();
//   };

//   // ✅ DOUBLE TAP FUNCTION
//   const handleDoubleTap = () => {
//     const now = Date.now();

//     if (lastTap.current && (now - lastTap.current) < 300) {
//       bigHeartScale.value = 0;
//       bigHeartOpacity.value = 1;

//       bigHeartScale.value = withSpring(1.5);
//       bigHeartOpacity.value = withSequence(
//         withTiming(1, { duration: 100 }),
//         withTiming(0, { duration: 600 })
//       );

//       heartScale.value = withSequence(
//         withTiming(1.4, { duration: 100 }),
//         withSpring(1)
//       );

//       onLike();
//     }

//     lastTap.current = now;
//   };

//   const handleCommentPress = () => {
//     commentValue.value = withSequence(
//       withTiming(1.3, { duration: 100 }),
//       withSpring(1, { damping: 10 })
//     );
//     onComment();
//   };

//   const handleSharePress = () => {
//     shareOpacity.value = withSequence(withTiming(0, { duration: 200 }), withTiming(1));
//     shareTranslateX.value = withSequence(withTiming(20, { duration: 200 }), withTiming(0));
//     shareTranslateY.value = withSequence(withTiming(-20, { duration: 200 }), withTiming(0));
//     onShare();
//   };

//   const mediaItems = [
//     ...(item.videoUri ? [{ type: 'video', uri: item.videoUri }] : []),
//     ...(item.photos || []).map((uri) => ({ type: 'photo', uri })),
//   ];

//   const renderMedia = ({ item: media, index }) => (
//     <View style={styles.mediaWrapper}>
//       {media.type === 'video' ? (
//         <View style={styles.videoContainer}>
          
//           {/* ✅ DOUBLE TAP WRAPPER */}
//           <TouchableOpacity
//             activeOpacity={1}
//             onPress={() => setIsPlaying(prev => !prev)}
//             onPressOut={handleDoubleTap}
//             style={styles.videoContainer}
//           >
//               <Video
//                 source={{ uri: media.uri }}
//                 style={styles.videoThumbnail}
//                 resizeMode={ResizeMode.CONTAIN}
//                 isLooping
//                 shouldPlay={isPlaying}
//                 isMuted={false}
//                 volume={1}
//                 useNativeControls={false}
//               />

//               {!isPlaying && (
//                 <View style={styles.playOverlay}>
//                   <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
//                 </View>
//               )}

//               {/* ✅ BIG HEART */}
//               <Animated.View style={[styles.bigHeart, animatedBigHeartStyle]}>
//                 <Ionicons name="heart" size={100} color="#ff2d55" />
//               </Animated.View>

//             </TouchableOpacity>
//         </View>
//       ) : (
//         <Image source={{ uri: media.uri }} style={styles.imageMedia} resizeMode="contain" />
//       )}

//       {mediaItems.length > 1 && (
//         <View style={styles.mediaCounter}>
//           <Text style={styles.counterText}>{index + 1}/{mediaItems.length}</Text>
//         </View>
//       )}
//     </View>
//   );

//   return (
//   <View style={styles.cardWrapper}>
//     <Animated.View
//       style={[
//         styles.card,
//         { backgroundColor: colors.card },
//         animatedCardStyle,
//       ]}
//     >
//       <Pressable
//         onPressIn={handlePressIn}
//         onPressOut={handlePressOut}
//         onPress={onPress}
//       >
//         <View style={styles.cardHeader}>
//           <TouchableOpacity style={styles.headerLeft} onPress={onUserPress}>
//             <View style={[styles.avatar, { backgroundColor: colors.primary }]} />
//             <View>
//               <Text style={[styles.username, { color: colors.text }]}>{item.user}</Text>
//               <Text style={[styles.location, { color: colors.subtext }]}>{item.location}</Text>
//             </View>
//           </TouchableOpacity>

//           {showMenu && (
//             <TouchableOpacity onPress={onMenuPress}>
//               <Ionicons name="ellipsis-horizontal" size={22} color={colors.subtext} />
//             </TouchableOpacity>
//           )}
//         </View>

//         <View style={styles.descriptionPreview}>
//           <Text numberOfLines={3} style={[styles.previewText, { color: colors.text }]}>
//             {item.description}
//           </Text>
//         </View>
//       </Pressable>

//       <FlatList
//         data={mediaItems}
//         renderItem={renderMedia}
//         horizontal
//         pagingEnabled
//         showsHorizontalScrollIndicator={false}
//         keyExtractor={(_, index) => index.toString()}
//         style={styles.galleryList}
//         nestedScrollEnabled
//         directionalLockEnabled
//       />


//       {showActions && (
//         <View style={styles.cardFooter}>
//           <View style={styles.actionsRow}>

//             {/* LIKE */}
//             <TouchableOpacity onPress={handleLikePress} style={styles.actionItem}>
//               <Animated.View style={animatedHeartStyle}>
//                 <Ionicons
//                   name={liked ? "heart" : "heart-outline"}
//                   size={26}
//                   color={liked ? "#ff2d55" : colors.text}
//                 />
//               </Animated.View>
//               <Text style={[styles.actionText, { color: colors.text }]}>
//                 {likeCount}
//               </Text>
//             </TouchableOpacity>

//             {/* COMMENT */}
//             <TouchableOpacity onPress={handleCommentPress} style={styles.actionItem}>
//               <Animated.View style={animatedCommentStyle}>
//                 <Ionicons
//                   name="chatbubble-outline"
//                   size={26}
//                   color={colors.text}
//                 />
//               </Animated.View>
//               <Text style={[styles.actionText, { color: colors.text }]}>
//                 Comment
//               </Text>
//             </TouchableOpacity>

//             {/* SHARE */}
//             <TouchableOpacity onPress={handleSharePress} style={styles.actionItem}>
//               <Animated.View style={animatedShareStyle}>
//                 <Ionicons
//                   name="paper-plane-outline"
//                   size={26}
//                   color={colors.text}
//                 />
//               </Animated.View>
//               <Text style={[styles.actionText, { color: colors.text }]}>
//                 Share
//               </Text>
//             </TouchableOpacity>

//           </View>
//         </View>
//       )}
//     </Animated.View>
//   </View>
//   );
// }

// const styles = StyleSheet.create({
//   cardWrapper: { 
//     paddingHorizontal: 16, 
//     paddingVertical: 12 
//   },
//   card: { 
//     borderRadius: 24, 
//     overflow: "hidden", 
//     elevation: 8, 
//     shadowColor: "#000", 
//     shadowOffset: { width: 0, height: 10 }, 
//     shadowOpacity: 0.1, 
//     shadowRadius: 15,
//     borderWidth: 1, // Base border for Reanimated to work from
//   },
//   cardHeader: { 
//     flexDirection: "row", 
//     justifyContent: "space-between", 
//     alignItems: "center", 
//     paddingTop: 18,
//     paddingHorizontal: 16,
//     paddingBottom: 12 
//   },
//   headerLeft: { 
//     flexDirection: "row", 
//     alignItems: "center" 
//   },
//   avatar: { 
//     width: 44, 
//     height: 44, 
//     borderRadius: 14, 
//     marginRight: 12 
//   },
//   username: { 
//     fontWeight: "900", 
//     fontSize: 16, 
//     letterSpacing: -0.5 
//   },
//   location: { 
//     fontSize: 12, 
//     fontWeight: "500",
//     opacity: 0.6 
//   },
//   descriptionPreview: { 
//     paddingHorizontal: 16, 
//     paddingBottom: 16 
//   },
//   previewText: { 
//     fontSize: 15, 
//     lineHeight: 22 
//   },
//   galleryList: { 
//     width: width - 32 
//   },
//   mediaWrapper: { 
//     width: width - 32, 
//     height: 400, 
//     backgroundColor: '#000' 
//   },
//   videoContainer: { 
//     width: "100%", 
//     height: "100%" 
//   },
//   videoThumbnail: { 
//     width: "100%", 
//     height: "100%" 
//   },
//   imageMedia: { 
//     width: "100%", 
//     height: "100%" 
//   },
//   playOverlay: { 
//     ...StyleSheet.absoluteFillObject, 
//     justifyContent: "center", 
//     alignItems: "center", 
//     backgroundColor: "rgba(0,0,0,0.1)" 
//   },
//   mediaCounter: { 
//     position: 'absolute', 
//     top: 16, 
//     right: 16, 
//     backgroundColor: 'rgba(0,0,0,0.7)', 
//     paddingHorizontal: 10, 
//     paddingVertical: 4, 
//     borderRadius: 12 
//   },
//   counterText: { 
//     color: '#fff', 
//     fontSize: 10, 
//     fontWeight: "800" 
//   },
//   cardFooter: { 
//     flexDirection: "row", 
//     paddingVertical: 18, 
//     paddingHorizontal: 18, 
//     alignItems: "center" 
//   },
//   actionLeft: { 
//     flexDirection: "row", 
//     alignItems: "center", 
//     gap: 30 
//   },
//   actionBtn: { 
//     justifyContent: 'center', 
//     alignItems: 'center' 
//   },
//   actionsRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//     width: "100%",
//   },
//   actionItem: {
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 6,
//     paddingVertical: 6,
//   },
//   actionText: {
//     fontSize: 12,
//     fontWeight: "600",
//     opacity: 0.7,
//   },
//   likeCountText: {
//     fontSize: 15,
//     fontWeight: "600",
//   },

//   bigHeart: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     transform: [{ translateX: -50 }, { translateY: -50 }],
//   }
// });

import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Image, Pressable } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming
} from "react-native-reanimated";

import ConfettiCannon from "react-native-confetti-cannon";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

export default function ProjectCard({
  item,
  colors,
  onPress,
  onUserPress,
  showActions = false,
  liked = false,
  likeCount = 0,
  onLike,
  onShare,
  onComment,
  showMenu = false,
  onMenuPress,
}) {

  const [isPlaying, setIsPlaying] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const lastTap = React.useRef(null);

  const bigHeartScale = useSharedValue(0);
  const bigHeartOpacity = useSharedValue(0);

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const borderOpacity = useSharedValue(0.1);
  const borderWidth = useSharedValue(1);

  const heartScale = useSharedValue(1);
  const commentValue = useSharedValue(1);
  const shareTranslateX = useSharedValue(0);
  const shareTranslateY = useSharedValue(0);
  const shareOpacity = useSharedValue(1);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
    borderWidth: borderWidth.value,
    borderColor: `rgba(0,0,0,${borderOpacity.value})`,
  }));

  const animatedHeartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const animatedCommentStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: commentValue.value },
      { rotate: `${(commentValue.value - 1) * 45}deg` }
    ],
  }));

  const animatedShareStyle = useAnimatedStyle(() => ({
    opacity: shareOpacity.value,
    transform: [
      { translateX: shareTranslateX.value },
      { translateY: shareTranslateY.value },
    ],
  }));

  const animatedBigHeartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: bigHeartScale.value }],
    opacity: bigHeartOpacity.value,
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
    opacity.value = withSpring(0.9);
    borderWidth.value = withTiming(2, { duration: 100 });
    borderOpacity.value = withTiming(1, { duration: 100 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
    opacity.value = withSpring(1);
    borderWidth.value = withSpring(1);
    borderOpacity.value = withSpring(0.1);
  };

  const triggerLikeFX = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    heartScale.value = withSequence(
      withTiming(1.5, { duration: 120 }),
      withSpring(1, { damping: 8 })
    );

    setShowConfetti(true);

    setTimeout(() => setShowConfetti(false), 1200);
  };

  const handleLikePress = () => {
    if (!liked) {
      triggerLikeFX();
    }

    onLike();
  };

  const handleDoubleTap = () => {
    const now = Date.now();

    if (lastTap.current && (now - lastTap.current) < 300) {

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

      bigHeartScale.value = 0;
      bigHeartOpacity.value = 1;

      bigHeartScale.value = withSequence(
        withSpring(1.8, { damping: 8 }),
        withSpring(1.2),
        withTiming(0.8, { duration: 200 })
      );

      bigHeartOpacity.value = withSequence(
        withTiming(1, { duration: 100 }),
        withTiming(0, { duration: 600 })
      );

      if (!liked) {
        triggerLikeFX();
      }

      onLike();
    }

    lastTap.current = now;
  };

  const handleCommentPress = () => {
    Haptics.selectionAsync();

    commentValue.value = withSequence(
      withTiming(1.3, { duration: 100 }),
      withSpring(1)
    );

    onComment();
  };

  const handleSharePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    shareOpacity.value = withSequence(withTiming(0), withTiming(1));
    shareTranslateX.value = withSequence(withTiming(20), withTiming(0));
    shareTranslateY.value = withSequence(withTiming(-20), withTiming(0));

    onShare();
  };

  const mediaItems = [
    ...(item.videoUri ? [{ type: "video", uri: item.videoUri }] : []),
    ...(item.photos || []).map((uri) => ({ type: "photo", uri })),
  ];

  const renderMedia = ({ item: media, index }) => (
    <View style={styles.mediaWrapper}>
      {media.type === "video" ? (
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setIsPlaying(prev => !prev)}
          onPressOut={handleDoubleTap}
          style={styles.videoContainer}
        >
          <Video
            source={{ uri: media.uri }}
            style={styles.videoThumbnail}
            resizeMode={ResizeMode.CONTAIN}
            isLooping
            shouldPlay={isPlaying}
          />

          {!isPlaying && (
            <View style={styles.playOverlay}>
              <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
            </View>
          )}

          <Animated.View style={[styles.bigHeart, animatedBigHeartStyle]}>
            <Ionicons name="heart" size={100} color="#ff2d55" />
          </Animated.View>

        </TouchableOpacity>
      ) : (
        <Image source={{ uri: media.uri }} style={styles.imageMedia} resizeMode="contain" />
      )}

      {mediaItems.length > 1 && (
        <View style={styles.mediaCounter}>
          <Text style={styles.counterText}>{index + 1}/{mediaItems.length}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.cardWrapper}>

      {showConfetti && (
        <ConfettiCannon count={70} origin={{ x: width / 2, y: 0 }} fadeOut />
      )}

      <Animated.View style={[styles.card, { backgroundColor: colors.card }, animatedCardStyle]}>
        <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>

          <View style={styles.cardHeader}>
            <TouchableOpacity style={styles.headerLeft} onPress={onUserPress}>
              <View style={[styles.avatar, { backgroundColor: colors.primary }]} />
              <View>
                <Text style={[styles.username, { color: colors.text }]}>{item.user}</Text>
                <Text style={[styles.location, { color: colors.subtext }]}>{item.location}</Text>
              </View>
            </TouchableOpacity>

            {showMenu && (
              <TouchableOpacity onPress={onMenuPress}>
                <Ionicons name="ellipsis-horizontal" size={22} color={colors.subtext} />
              </TouchableOpacity>
            )}
          </View>

          <View style={styles.descriptionPreview}>
            <Text numberOfLines={3} style={[styles.previewText, { color: colors.text }]}>
              {item.description}
            </Text>
          </View>
        </Pressable>

        <FlatList
          data={mediaItems}
          renderItem={renderMedia}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, index) => index.toString()}
        />

        {showActions && (
          <View style={styles.cardFooter}>
            <View style={styles.actionsRow}>

              <TouchableOpacity onPress={handleLikePress} style={styles.actionItem}>
                <Animated.View style={animatedHeartStyle}>
                  <Ionicons name={liked ? "heart" : "heart-outline"} size={26} color={liked ? "#ff2d55" : colors.text} />
                </Animated.View>
                <Text style={[styles.actionText, { color: colors.text }]}>{likeCount}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleCommentPress} style={styles.actionItem}>
                <Animated.View style={animatedCommentStyle}>
                  <Ionicons name="chatbubble-outline" size={26} color={colors.text} />
                </Animated.View>
                <Text style={[styles.actionText, { color: colors.text }]}>Comment</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={handleSharePress} style={styles.actionItem}>
                <Animated.View style={animatedShareStyle}>
                  <Ionicons name="paper-plane-outline" size={26} color={colors.text} />
                </Animated.View>
                <Text style={[styles.actionText, { color: colors.text }]}>Share</Text>
              </TouchableOpacity>

            </View>
          </View>
        )}

      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: { paddingHorizontal: 16, paddingVertical: 12 },
  card: {
    borderRadius: 24,
    overflow: "hidden",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 44, height: 44, borderRadius: 14, marginRight: 12 },
  username: { fontWeight: "900", fontSize: 16 },
  location: { fontSize: 12, opacity: 0.6 },
  descriptionPreview: { paddingHorizontal: 16, paddingBottom: 16 },
  previewText: { fontSize: 15, lineHeight: 22 },
  mediaWrapper: { width: width - 32, height: 400, backgroundColor: "#000" },
  videoContainer: { width: "100%", height: "100%" },
  videoThumbnail: { width: "100%", height: "100%" },
  imageMedia: { width: "100%", height: "100%" },
  playOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: "center", alignItems: "center" },
  mediaCounter: {
    position: "absolute",
    top: 16,
    right: 16,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  counterText: { color: "#fff", fontSize: 10 },
  cardFooter: { paddingVertical: 18, paddingHorizontal: 18 },
  actionsRow: { flexDirection: "row", justifyContent: "space-around", width: "100%" },
  actionItem: { alignItems: "center", gap: 6 },
  actionText: { fontSize: 12, opacity: 0.7 },
  bigHeart: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: [{ translateX: -50 }, { translateY: -50 }],
  },
});