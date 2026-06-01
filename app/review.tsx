import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ReviewScreen() {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const handleSubmit = () => {
    alert("Ulasan berhasil dikirim!");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nilai Produk</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Bagaimana kualitas produk ini?</Text>
        <View style={styles.starRow}>
          {[1, 2, 3, 4, 5].map((star) => (
            <TouchableOpacity key={star} onPress={() => setRating(star)}>
              <Ionicons 
                name={star <= rating ? "star" : "star-outline"} 
                size={40} 
                color={star <= rating ? "#f59e0b" : "#d1d5db"} 
              />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Tulis Ulasan</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Bagikan pengalamanmu menggunakan produk ini..."
          multiline
          numberOfLines={4}
          value={reviewText}
          onChangeText={setReviewText}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Kirim Penilaian</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e5e7eb" },
  backBtn: { padding: 5 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  content: { padding: 20 },
  title: { fontSize: 16, fontWeight: "bold", color: "#1f2937", textAlign: "center", marginBottom: 15 },
  starRow: { flexDirection: "row", justifyContent: "center", gap: 10, marginBottom: 30 },
  label: { fontSize: 14, fontWeight: "bold", color: "#374151", marginBottom: 10 },
  textArea: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 8, padding: 15, fontSize: 14, height: 120, textAlignVertical: "top" },
  submitBtn: { backgroundColor: "#2563eb", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 30 },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});