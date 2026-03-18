import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Video, ResizeMode } from "expo-av";
import { Ionicons } from "@expo/vector-icons";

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
  return (
    <View style={styles.cardWrapper}>
      <TouchableOpacity
        style={[
          styles.card,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
        onPress={onPress}
        activeOpacity={0.95}
      >
        {showMenu && (
          <TouchableOpacity style={styles.menuDots} onPress={onMenuPress}>
            <Ionicons
              name="ellipsis-horizontal"
              size={22}
              color={colors.subtext}
            />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.cardHeader}
          onPress={onUserPress}
          disabled={!onUserPress}
          activeOpacity={onUserPress ? 0.7 : 1}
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

        <View style={styles.videoContainer}>
          <Video
            source={{ uri: item.videoUri }}
            style={styles.videoThumbnail}
            resizeMode={ResizeMode.CONTAIN}
            isLooping
            shouldPlay={!disableAutoPlay}
            isMuted
          />
          <View style={styles.playOverlay}>
            <Ionicons name="play" size={40} color="rgba(255,255,255,0.7)" />
          </View>
        </View>

        {showActions && (
          <View style={styles.cardFooter}>
            <TouchableOpacity onPress={onLike}>
              <Ionicons
                name={liked ? "heart" : "heart-outline"}
                size={24}
                color={liked ? "red" : colors.text}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={onShare}>
              <Ionicons
                name="share-social-outline"
                size={24}
                color={colors.text}
                style={{ marginLeft: 15 }}
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={onComment}>
              <Ionicons
                name="chatbubble-outline"
                size={24}
                color={colors.text}
                style={{ marginLeft: 15 }}
              />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.descriptionPreview}>
          <Text
            numberOfLines={2}
            style={[styles.previewText, { color: colors.text }]}
          >
            <Text style={{ fontWeight: "700" }}>{item.user} </Text>
            {item.description}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  cardWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  card: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 12,
    marginRight: 12,
  },
  username: {
    fontWeight: "700",
    fontSize: 15,
  },
  location: {
    fontSize: 11,
    marginTop: 1,
  },
  menuDots: {
    position: "absolute",
    top: 20,
    right: 16,
    zIndex: 10,
  },
  videoContainer: {
    width: "100%",
    height: 320,
    position: "relative",
  },
  videoThumbnail: {
    width: "100%",
    height: "100%",
  },
  playOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.1)",
  },
  cardFooter: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  descriptionPreview: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  previewText: {
    fontSize: 14,
    lineHeight: 18,
  },
});