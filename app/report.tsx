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

export default function ReportScreen() {
  const router = useRouter();
  const [report, setReport] = useState("");

  const handleSubmit = () => {
    alert("Laporan berhasil dikirim ke Admin PondasiKita.");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Laporkan Masalah</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <Text style={styles.warningText}>Laporan palsu dapat menyebabkan akun Anda ditangguhkan.</Text>
        
        <Text style={styles.label}>Detail Laporan</Text>
        <TextInput
          style={styles.textArea}
          placeholder="Deskripsikan masalah yang terjadi dengan toko/produk ini..."
          multiline
          numberOfLines={5}
          value={report}
          onChangeText={setReport}
        />

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
          <Text style={styles.submitBtnText}>Kirim Laporan</Text>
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
  warningText: { color: "#dc2626", fontSize: 12, backgroundColor: "#fef2f2", padding: 10, borderRadius: 6, marginBottom: 20 },
  label: { fontSize: 14, fontWeight: "bold", color: "#374151", marginBottom: 10 },
  textArea: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 8, padding: 15, fontSize: 14, height: 120, textAlignVertical: "top" },
  submitBtn: { backgroundColor: "#dc2626", padding: 15, borderRadius: 8, alignItems: "center", marginTop: 30 },
  submitBtnText: { color: "#fff", fontWeight: "bold", fontSize: 16 }
});