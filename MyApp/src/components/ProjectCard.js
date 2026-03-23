import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Dimensions, Image, Pressable } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring 
} from "react-native-reanimated";

const { width } = Dimensions.get('window');

export default function ProjectCard({
  item,
  colors,
  onPress,
  onUserPress,
  showActions = false,
  liked = false,
  onLike,
  onShare,
  onComment,
  showMenu = false,
  onMenuPress,
  disableAutoPlay = false,
}) {
  
  // --- ANIMATION LOGIC ---
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 }); // Subtle shrink
    opacity.value = withSpring(0.9); // Slight dim
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
    opacity.value = withSpring(1);
  };

  // --- MEDIA HANDLING ---
  const mediaItems = [
    { type: 'video', uri: item.videoUri },
    ...(item.photos || []).map(uri => ({ type: 'photo', uri }))
  ];

  const renderMedia = ({ item: media, index }) => {
    return (
      <View style={styles.mediaWrapper}>
        {media.type === 'video' ? (
          <View style={styles.videoContainer}>
            <Video
              source={{ uri: media.uri }}
              style={styles.videoThumbnail}
              resizeMode={ResizeMode.CONTAIN}
              isLooping
              shouldPlay={!disableAutoPlay}
              isMuted={false}
              useNativeControls={false}
              volume={1.0}
            />
            <View style={styles.playOverlay}>
              <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
            </View>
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
  };

  return (
    <View style={styles.cardWrapper}>
      {/* 2. Wrap the card in an Animated View and use Pressable for better interaction control */}
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <Animated.View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
            animatedStyle, // 3. Apply the animated style here
          ]}
        >
          {/* 1. Header (User Info) */}
          <View style={styles.cardHeader}>
            <TouchableOpacity
              style={styles.headerLeft}
              onPress={onUserPress}
              activeOpacity={0.7}
            >
              <View style={[styles.avatar, { backgroundColor: colors.primary }]} />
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

          {/* 2. Description */}
          <View style={styles.descriptionPreview}>
            <Text
              numberOfLines={3}
              style={[styles.previewText, { color: colors.text }]}
            >
              {item.description}
            </Text>
          </View>

          {/* 3. Media Gallery */}
          <FlatList
            data={mediaItems}
            renderItem={renderMedia}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(_, index) => index.toString()}
            style={styles.galleryList}
          />

          {/* 4. Footer Actions */}
          {showActions && (
            <View style={styles.cardFooter}>
              <View style={styles.actionLeft}>
                <TouchableOpacity onPress={onLike} style={styles.actionBtn}>
                  <Ionicons
                    name={liked ? "heart" : "heart-outline"}
                    size={24}
                    color={liked ? "red" : colors.text}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={onComment} style={styles.actionBtn}>
                  <Ionicons
                    name="chatbubble-outline"
                    size={24}
                    color={colors.text}
                  />
                </TouchableOpacity>

                <TouchableOpacity onPress={onShare} style={styles.actionBtn}>
                  <Ionicons
                    name="paper-plane-outline"
                    size={24}
                    color={colors.text}
                  />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  card: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 12,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12,
  },
  username: {
    fontWeight: "700",
    fontSize: 15,
  },
  location: {
    fontSize: 12,
    marginTop: 2,
  },
  descriptionPreview: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 20,
  },
  galleryList: {
    width: width - 32, 
  },
  mediaWrapper: {
    width: width - 32, 
    height: 350,
    backgroundColor: '#000',
  },
  videoContainer: {
    width: "100%",
    height: "100%",
  },
  videoThumbnail: {
    width: "100%",
    height: "100%",
  },
  imageMedia: {
    width: "100%",
    height: "100%",
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  mediaCounter: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  counterText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
  },
  actionLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionBtn: {
    marginRight: 20,
  },
});