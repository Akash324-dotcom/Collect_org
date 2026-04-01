import React, {useState} from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Image, Pressable } from "react-native";
import { Video, ResizeMode, Audio } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring,
  withSequence, 
  withTiming
} from "react-native-reanimated";

const { width } = Dimensions.get('window');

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
  disableAutoPlay = false,
}) {

  const [isPlaying, setIsPlaying] = React.useState(false);
  
  // --- ANIMATION SHARED VALUES ---
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const borderOpacity = useSharedValue(0.1);
  const borderWidth = useSharedValue(1);
  
  const heartScale = useSharedValue(1);
  const commentValue = useSharedValue(1);
  const shareTranslateX = useSharedValue(0);
  const shareTranslateY = useSharedValue(0);
  const shareOpacity = useSharedValue(1);

  // --- ANIMATED STYLES ---

  // 1. The Interactive Border & Card Scale
  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
    borderWidth: borderWidth.value,
    borderColor: `rgba(0, 0, 0, ${borderOpacity.value})`, // Dynamic black border
  }));

  // 2. Icon Animations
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

  // --- INTERACTION HANDLERS ---

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
    opacity.value = withSpring(0.9);
    borderWidth.value = withTiming(2, { duration: 100 });
    borderOpacity.value = withTiming(1, { duration: 100 }); // Border becomes solid black
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
    opacity.value = withSpring(1);
    borderWidth.value = withSpring(1);
    borderOpacity.value = withSpring(0.1); // Border fades back
  };

  const handleLikePress = () => {
    heartScale.value = withSequence(
      withTiming(1.4, { duration: 100 }),
      withSpring(1, { damping: 10, stiffness: 100 })
    );
    onLike();
  };

  const handleCommentPress = () => {
    commentValue.value = withSequence(
      withTiming(1.3, { duration: 100 }),
      withSpring(1, { damping: 10 })
    );
    onComment();
  };

  const handleSharePress = () => {
    shareOpacity.value = withSequence(withTiming(0, { duration: 200 }), withTiming(1));
    shareTranslateX.value = withSequence(withTiming(20, { duration: 200 }), withTiming(0, { duration: 0 }));
    shareTranslateY.value = withSequence(withTiming(-20, { duration: 200 }), withTiming(0, { duration: 0 }));
    onShare();
  };

  // --- MEDIA RENDERER ---
  const mediaItems = [
    ...(item.videoUri ? [{ type: 'video', uri: item.videoUri }] : []),
    ...(item.photos || []).map((uri) => ({ type: 'photo', uri })),
  ];

  const renderMedia = ({ item: media, index }) => (
    <View style={styles.mediaWrapper}>
      {media.type === 'video' ? (
        <View style={styles.videoContainer}>
          <TouchableOpacity onPress={() => setIsPlaying(prev => !prev)} style={styles.videoContainer}>
            <Video
              source={{ uri: media.uri }}
              style={styles.videoThumbnail}
              resizeMode={ResizeMode.CONTAIN}
              isLooping
              shouldPlay={isPlaying}
              isMuted={false}
              volume={1}
              useNativeControls={false}
            />
            {/* Now inside the touchable */}
            {!isPlaying && (
              <View style={styles.playOverlay}>
                <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
              </View>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <Image
          source={{ uri: media.uri }}
          style={styles.imageMedia}
          resizeMode="contain"
        />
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
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: colors.card },
        animatedCardStyle,
      ]}
    >
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        {/* Header */}
        <View style={styles.cardHeader}>
          <TouchableOpacity
            style={styles.headerLeft}
            onPress={onUserPress}
            activeOpacity={0.7}
          >
            <Image
              source={
                item.profilePictureUrl
                  ? { uri: item.profilePictureUrl }
                  : { uri: "https://placedog.net/200/200" }
              }
              style={styles.avatar}
            />
            <View>
              <Text style={[styles.username, { color: colors.text }]}>
                {item.user}
              </Text>
              <Text style={[styles.location, { color: colors.subtext }]}>
                {item.location}
              </Text>
            </View>
          </TouchableOpacity>

          {showMenu && (
            <TouchableOpacity onPress={onMenuPress}>
              <Ionicons
                name="ellipsis-horizontal"
                size={22}
                color={colors.subtext}
              />
            </TouchableOpacity>
          )}
        </View>

        {/* Description */}
        <View style={styles.descriptionPreview}>
          <Text
            numberOfLines={3}
            style={[styles.previewText, { color: colors.text }]}
          >
            {item.description}
          </Text>
          {item.uploading && (
          <Text style={{ color: "orange", marginTop: 6, fontWeight: "600" }}>
            Uploading...
          </Text>
        )}
        </View>
      </Pressable>

      {/* Media FlatList */}
      <FlatList
        data={mediaItems}
        renderItem={renderMedia}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, index) => index.toString()}
        style={styles.galleryList}
        nestedScrollEnabled
        directionalLockEnabled
      />

      {/* Actions */}
      {showActions && (
        <View style={styles.cardFooter}>
          <View style={styles.actionLeft}>
            <TouchableOpacity onPress={handleLikePress} style={styles.actionBtn}>
              <Animated.View style={animatedHeartStyle}>
                <Ionicons
                  name={liked ? "heart" : "heart-outline"}
                  size={26}
                  color={liked ? "#ff2d55" : colors.text}
                />
              </Animated.View>
              <Text style={[styles.likeCountText, { color: colors.text }]}>
                {likeCount}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleCommentPress} style={styles.actionBtn}>
              <Animated.View style={animatedCommentStyle}>
                <Ionicons
                  name="chatbubble-outline"
                  size={26}
                  color={colors.text}
                />
              </Animated.View>
            </TouchableOpacity>

            <TouchableOpacity onPress={handleSharePress} style={styles.actionBtn}>
              <Animated.View style={animatedShareStyle}>
                <Ionicons
                  name="paper-plane-outline"
                  size={26}
                  color={colors.text}
                />
              </Animated.View>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </Animated.View>
  </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: { 
    paddingHorizontal: 16, 
    paddingVertical: 12 
  },
  card: { 
    borderRadius: 24, 
    overflow: "hidden", 
    elevation: 8, 
    shadowColor: "#000", 
    shadowOffset: { width: 0, height: 10 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 15,
    borderWidth: 1, // Base border for Reanimated to work from
  },
  cardHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    paddingTop: 18,
    paddingHorizontal: 16,
    paddingBottom: 12 
  },
  headerLeft: { 
    flexDirection: "row", 
    alignItems: "center" 
  },
  avatar: { 
    width: 44, 
    height: 44, 
    borderRadius: 14, 
    marginRight: 12 
  },
  username: { 
    fontWeight: "900", 
    fontSize: 16, 
    letterSpacing: -0.5 
  },
  location: { 
    fontSize: 12, 
    fontWeight: "500",
    opacity: 0.6 
  },
  descriptionPreview: { 
    paddingHorizontal: 16, 
    paddingBottom: 16 
  },
  previewText: { 
    fontSize: 15, 
    lineHeight: 22 
  },
  galleryList: { 
    width: width - 32 
  },
  mediaWrapper: { 
    width: width - 32, 
    height: 400, 
    backgroundColor: '#000' 
  },
  videoContainer: { 
    width: "100%", 
    height: "100%" 
  },
  videoThumbnail: { 
    width: "100%", 
    height: "100%" 
  },
  imageMedia: { 
    width: "100%", 
    height: "100%" 
  },
  playOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: "rgba(0,0,0,0.1)" 
  },
  mediaCounter: { 
    position: 'absolute', 
    top: 16, 
    right: 16, 
    backgroundColor: 'rgba(0,0,0,0.7)', 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 12 
  },
  counterText: { 
    color: '#fff', 
    fontSize: 10, 
    fontWeight: "800" 
  },
  cardFooter: { 
    flexDirection: "row", 
    paddingVertical: 18, 
    paddingHorizontal: 18, 
    alignItems: "center" 
  },
  actionLeft: { 
    flexDirection: "row", 
    alignItems: "center", 
    gap: 30 
  },
  actionBtn: { 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  likeCountText: {
    fontSize: 15,
    fontWeight: "600",
  },
});