import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ProjectCard from "../components/ProjectCard";
import { useTheme } from "../../App";
import { useFocusEffect } from "@react-navigation/native";


export default function SearchScreen({ route, navigation }) {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { posts } = route.params;

  const [query, setQuery] = useState("");

  const filteredPosts = posts.filter((post) => {
    const text = query.toLowerCase();

    return (
      post.description?.toLowerCase().includes(text) ||
      post.user?.toLowerCase().includes(text) ||
      post.location?.toLowerCase().includes(text) ||
      post.languages?.join(" ").toLowerCase().includes(text)
    );
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      
      {/* Header */}
      <View
            style={[
            styles.header,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
            ]}
        >
            <TouchableOpacity onPress={() => navigation.getParent()?.openDrawer()}>
            <Text style={[styles.menuIcon, { color: colors.text }]}>☰</Text>
            </TouchableOpacity>
    
            <Text style={[styles.headerTitle, { color: colors.text }]}>My Profile</Text>
    
            <TouchableOpacity onPress={toggleTheme}>
            <Ionicons
                name={isDarkMode ? "sunny" : "moon"}
                size={24}
                color={colors.primary}
            />
            </TouchableOpacity>
        </View>

      {/* Search Input */}
      <TextInput
        placeholder="Search projects..."
        placeholderTextColor={colors.subtext}
        style={[styles.searchInput, { backgroundColor: colors.inputBg, color: colors.text }]}
        value={query}
        onChangeText={setQuery}
      />

      {/* Results */}
      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            item={item}
            colors={colors}
            onPress={() => {}}
            showActions={false}
          />
        )}
        ListEmptyComponent={
          <Text style={{ color: colors.subtext, textAlign: "center", marginTop: 40 }}>
            No results found
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  menuIcon: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
  },
  searchInput: {
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 15,
  },
});