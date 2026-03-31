import React from "react";
import {
  View,
  Text,
  Modal,
  FlatList,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";


function formatCommentTime(timestamp) {
  if (!timestamp) return "";

  let date;

  if (typeof timestamp === "string") {
    date = new Date(timestamp);
  } else if (timestamp?.toDate) {
    date = timestamp.toDate(); 
  } else {
    date = new Date(timestamp);
  }

  return date.toLocaleString("en-US", {
    month: "short", 
    day: "numeric",  
    year: "numeric", 
    hour: "numeric", 
    minute: "2-digit",
    hour12: true,     
  });
}

export default function CommentsModal({
  visible,
  onClose,
  comments,
  commentText,
  setCommentText,
  onSubmit,
  colors,
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            style={styles.keyboardContainer}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            keyboardVerticalOffset={0}
            >
            <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
              <View style={styles.commentsHeader}>
                <Text style={[styles.commentsTitle, { color: colors.text }]}>
                  Comments
                </Text>
                <TouchableOpacity onPress={onClose}>
                  <Ionicons name="close-circle" size={30} color="gray" />
                </TouchableOpacity>
              </View>

              <FlatList
                data={comments}
                keyExtractor={(item, index) => item.id || item.time || index.toString()}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <Text style={{ marginTop: 20, color: colors.subtext }}>
                    No comments yet.
                  </Text>
                }
                renderItem={({ item }) => (
                  <View style={styles.commentRow}>
                    <Text style={[styles.commentUser, { color: colors.text }]}>
                      {item.userName || "User"}
                    </Text>
                    <Text style={[styles.commentBody, { color: colors.text }]}>
                      {item.text}
                    </Text>
                    <Text style={[styles.commentTime, { color: colors.subtext }]}>
                      {formatCommentTime(item.time)}
                    </Text>
                  </View>
                )}
              />

              <View style={styles.commentInputRow}>
                <TextInput
                  style={[
                    styles.input,
                    {
                      flex: 1,
                      marginRight: 10,
                      backgroundColor: colors.inputBg,
                      color: colors.text,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="Write a comment..."
                  placeholderTextColor={colors.subtext}
                  value={commentText}
                  onChangeText={setCommentText}
                  multiline
                />
                <TouchableOpacity
                  style={[styles.submitBtn, styles.submitBtnCompact]}
                  onPress={onSubmit}
                >
                  <Text style={styles.submitText}>Post</Text>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    height: "75%",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  keyboardContainer: {
  flex: 1,
  width: "100%",
  justifyContent: "flex-end",
  },
  commentsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  commentsTitle: {
    fontSize: 20,
    fontWeight: "bold",
  },
  commentRow: {
    paddingVertical: 12,
  },
  commentUser: {
    fontWeight: "bold",
  },
  commentBody: {
    marginTop: 4,
  },
  commentTime: {
    fontSize: 12,
    marginTop: 2,
  },
  commentInputRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: "#6366f1",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  submitBtnCompact: {
    marginTop: 0,
    paddingHorizontal: 15,
  },
  submitText: {
    color: "white",
    fontWeight: "bold",
  },
});