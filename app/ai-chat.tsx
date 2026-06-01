import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AiChatScreen() {
  const router = useRouter();
  const [text, setText] = useState("");

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={24} /></TouchableOpacity>
        <Text style={styles.headerTitle}>PondasiBot AI</Text>
      </View>
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <Text style={{color: '#999'}}>Tanya apa saja soal konstruksi...</Text>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.inputContainer}>
          <TextInput style={styles.input} value={text} onChangeText={setText} placeholder="Tanya estimasi RAB..." />
          <TouchableOpacity><Ionicons name="send" size={24} color="#2563eb" /></TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Gunakan styles yang sama dengan chat-room.tsx
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", padding: 15, alignItems: "center", borderBottomWidth: 1, borderColor: "#eee" },
  headerTitle: { fontSize: 16, fontWeight: "bold", marginLeft: 15 },
  inputContainer: { flexDirection: "row", padding: 10, borderTopWidth: 1, borderColor: "#eee" },
  input: { flex: 1, padding: 10, backgroundColor: "#f9fafb", borderRadius: 20, marginRight: 10 }
});