import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Video, ResizeMode } from "expo-av";

export default function ProjectDetailModal({
  visible,
  project,
  onClose,
  colors,
}) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.detailContainer, { backgroundColor: colors.background }]}>
        <View style={styles.detailHeaderLine} />
        <TouchableOpacity onPress={onClose} style={styles.detailClose}>
          <Ionicons name="chevron-down" size={30} color={colors.subtext} />
        </TouchableOpacity>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        >
          <Video
            source={{ uri: project?.videoUri }}
            style={styles.detailVideo}
            useNativeControls
            resizeMode={ResizeMode.CONTAIN}
            shouldPlay={!!project}
          />

          <View style={styles.detailBody}>
            <Text style={[styles.detailTitle, { color: colors.text }]}>
              {project?.user}'s Project
            </Text>

            <View
              style={[
                styles.detailLocationBadge,
                { backgroundColor: colors.inputBg || colors.card },
              ]}
            >
              <Ionicons name="location" size={14} color={colors.primary} />
              <Text style={[styles.detailLocationText, { color: colors.subtext }]}>
                {project?.location}
              </Text>
            </View>

            <Text style={[styles.detailDesc, { color: colors.text }]}>
              {project?.description}
            </Text>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Technologies Used
            </Text>

            <View style={styles.techBadgeContainer}>
              {project?.languages?.map((lang, index) => (
                <View
                  key={index}
                  style={[
                    styles.techBadge,
                    { backgroundColor: colors.primary + "15" },
                  ]}
                >
                  <Text style={[styles.techText, { color: colors.primary }]}>
                    {lang}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  detailContainer: {
    flex: 1,
  },
  detailHeaderLine: {
    width: 40,
    height: 5,
    backgroundColor: "#ccc",
    borderRadius: 3,
    alignSelf: "center",
    marginTop: 10,
  },
  detailClose: {
    alignSelf: "center",
    padding: 10,
  },
  detailVideo: {
    width: "100%",
    height: 400,
    backgroundColor: "#000",
  },
  detailBody: {
    padding: 24,
  },
  detailTitle: {
    fontSize: 26,
    fontWeight: "800",
  },
  detailLocationBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 8,
  },
  detailLocationText: {
    fontSize: 13,
    marginLeft: 4,
    fontWeight: "600",
  },
  detailDesc: {
    fontSize: 17,
    marginTop: 20,
    lineHeight: 26,
    opacity: 0.9,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 30,
  },
  techBadgeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 15,
    gap: 10,
  },
  techBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  techText: {
    fontWeight: "700",
    fontSize: 14,
  },
});