import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) {
      Alert.alert("Error", "Masukkan alamat email Anda.");
      return;
    }

    setLoading(true);
    try {
      // Pastikan kamu punya route POST /forgot-password di Laravel
      const res = await api.post("/forgot-password", { email });
      Alert.alert("Sukses", "Instruksi reset password telah dikirim ke email Anda.", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (error: any) {
      const msg = error.response?.data?.message || "Email tidak ditemukan.";
      Alert.alert("Gagal", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color="#333" />
      </TouchableOpacity>

      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Ionicons name="key-outline" size={40} color="#2563eb" />
        </View>
        <Text style={styles.title}>Lupa Password?</Text>
        <Text style={styles.subtitle}>
          Jangan khawatir! Masukkan email yang terdaftar dan kami akan mengirimkan instruksi untuk mengatur ulang password Anda.
        </Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { outlineStyle: "none" } as any]}
            placeholder="Alamat Email"
            placeholderTextColor="#999"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={handleReset} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.resetBtnText}>Kirim Instruksi</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  backBtn: { padding: 20 },
  container: { flex: 1, paddingHorizontal: 30, alignItems: "center", paddingTop: 20 },
  iconCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: "#eff6ff", justifyContent: "center", alignItems: "center", marginBottom: 20 },
  title: { fontSize: 22, fontWeight: "bold", color: "#1f2937", marginBottom: 10 },
  subtitle: { fontSize: 13, color: "#6b7280", textAlign: "center", lineHeight: 20, marginBottom: 30 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, width: "100%", height: 50, paddingHorizontal: 15, marginBottom: 20 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: "#333" },
  resetBtn: { backgroundColor: "#2563eb", width: "100%", height: 50, borderRadius: 10, justifyContent: "center", alignItems: "center", elevation: 2 },
  resetBtnText: { color: "#fff", fontSize: 15, fontWeight: "bold" },
});