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

export default function ReturnScreen() {
  const router = useRouter();
  const [reason, setReason] = useState("");

  const handleSubmit = () => {
    alert("Pengajuan Return sedang diproses.");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ajukan Pengembalian</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.label}>Alasan Return</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Jelaskan alasan pengembalian (barang rusak, tidak sesuai, dll)..."
          multiline
          numberOfLines={4}
          value={reason}
          onChangeText={setReason}
        />

        <View style={styles.uploadBox}>
          <Ionicons name="camera-outline" size={30} color="#9ca3af" />
          <Text style={styles.uploadText}>Unggah Foto Bukti</Text>
        </View>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Kirim Pengajuan</Text>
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
  label: { fontSize: 14, fontWeight: "bold", color: "#374151", marginBottom: 10 },
  textArea: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 8, padding: 15, fontSize: 14, height: 100, textAlignVertical: "top", marginBottom: 20 },
  uploadBox: { height: 100, borderWidth: 1, borderColor: "#d1d5db", borderStyle: "dashed", borderRadius: 8, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb" },
  uploadText: { color: "#6b7280", marginTop: 5, fontSize: 12 },
  submitBtn: { backgroundColor: "#ea580c", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 30 },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});