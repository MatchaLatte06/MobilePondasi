import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const router = useRouter();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // State Pesan Balasan (Inline Text)
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleLogin = async () => {
    // Reset pesan setiap kali tombol ditekan
    setErrorMessage("");
    setSuccessMessage("");

    if (!email || !password) {
      setErrorMessage("Email/Username dan Password wajib diisi!");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        username: email, 
        password: password,
      };

      const response = await api.post("/login", payload);

      if (response.data && response.data.token) {
        // Simpan token ke HP
        await AsyncStorage.setItem("userToken", response.data.token);
        
        // Tampilkan pesan sukses warna hijau
        setSuccessMessage("Login Berhasil! 🚀 Mengalihkan...");
        
        // Jeda 1.5 detik untuk animasi sukses sebelum pindah tab
        setTimeout(() => {
          router.replace("/(tabs)");
        }, 1500);

      } else {
        setErrorMessage("Gagal Login: Format server tidak memiliki token.");
        setLoading(false);
      }
    } catch (error: any) {
      let errorMsg = "Gagal terhubung ke server.";
      
      // Ambil pesan error spesifik dari backend Laravel
      if (error.response?.data?.errors) {
        const firstErrorKey = Object.keys(error.response.data.errors)[0];
        errorMsg = error.response.data.errors[firstErrorKey][0];
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMsg = error.response.data.error;
      }

      // Tampilkan pesan error warna merah
      setErrorMessage(errorMsg);
      setLoading(false); // Matikan loading hanya jika gagal
    } 
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          
          <View style={styles.headerContainer}>
            <View style={styles.logoBox}>
              <Ionicons name="business" size={40} color="#fff" />
            </View>
            <Text style={styles.title}>Selamat Datang!</Text>
            <Text style={styles.subtitle}>Masuk untuk mulai belanja material proyekmu di PondasiKita.</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.inputLabel}>Email atau Username</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none" } as any]}
                placeholder="Masukkan email atau username"
                placeholderTextColor="#999"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                editable={!successMessage ? true : false} // Kunci saat sukses
              />
            </View>

            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none", flex: 1 } as any]}
                placeholder="Masukkan password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!successMessage ? true : false} // Kunci saat sukses
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 5 }}>
                <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.forgotBtn} onPress={() => router.push("/(auth)/forgot-password")}>
              <Text style={styles.forgotText}>Lupa Password?</Text>
            </TouchableOpacity>

            {/* AREA PESAN NOTIFIKASI */}
            {errorMessage ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color="#ef4444" />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}

            {successMessage ? (
              <View style={styles.successBox}>
                <Ionicons name="checkmark-circle" size={18} color="#10b981" />
                <Text style={styles.successText}>{successMessage}</Text>
              </View>
            ) : null}

            <TouchableOpacity 
              style={[styles.loginBtn, successMessage ? { backgroundColor: "#10b981" } : null]} 
              onPress={handleLogin}
              disabled={loading || !!successMessage}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.loginBtnText}>
                  {successMessage ? "Berhasil Masuk" : "Masuk"}
                </Text>
              )}
            </TouchableOpacity>

            <View style={styles.separatorRow}>
              <View style={styles.separatorLine} />
              <Text style={styles.separatorText}>ATAU</Text>
              <View style={styles.separatorLine} />
            </View>

            <TouchableOpacity style={styles.googleBtn} onPress={() => alert("Google Auth segera disiapkan!")}>
              <Ionicons name="logo-google" size={20} color="#db4437" />
              <Text style={styles.googleBtnText}>Masuk dengan Google</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
              <Text style={styles.registerText}>Daftar Sekarang</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { flexGrow: 1, padding: 20, justifyContent: "center" },
  headerContainer: { alignItems: "center", marginBottom: 30, marginTop: 10 },
  logoBox: { width: 80, height: 80, backgroundColor: "#2563eb", borderRadius: 20, justifyContent: "center", alignItems: "center", marginBottom: 15, elevation: 5, shadowColor: "#2563eb", shadowOpacity: 0.4, shadowRadius: 10 },
  title: { fontSize: 24, fontWeight: "bold", color: "#1f2937", marginBottom: 8 },
  subtitle: { fontSize: 13, color: "#6b7280", textAlign: "center", paddingHorizontal: 20 },
  
  formContainer: { width: "100%" },
  inputLabel: { fontSize: 13, fontWeight: "600", color: "#4b5563", marginBottom: 8 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, marginBottom: 15, paddingHorizontal: 12, height: 50 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: "100%", fontSize: 14, color: "#1f2937" },
  
  forgotBtn: { alignSelf: "flex-end", marginBottom: 15 },
  forgotText: { fontSize: 13, color: "#2563eb", fontWeight: "600" },
  
  // Styling Box Notifikasi (Seragam dengan halaman Register)
  errorBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fef2f2", padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: "#fecaca" },
  errorText: { color: "#ef4444", fontSize: 13, marginLeft: 8, flex: 1, fontWeight: "500" },
  successBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#ecfdf5", padding: 12, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: "#a7f3d0" },
  successText: { color: "#10b981", fontSize: 13, marginLeft: 8, flex: 1, fontWeight: "500" },

  loginBtn: { backgroundColor: "#2563eb", height: 50, borderRadius: 10, justifyContent: "center", alignItems: "center", elevation: 2 },
  loginBtnText: { color: "#fff", fontSize: 15, fontWeight: "bold" },
  
  separatorRow: { flexDirection: "row", alignItems: "center", marginVertical: 25 },
  separatorLine: { flex: 1, height: 1, backgroundColor: "#e5e7eb" },
  separatorText: { marginHorizontal: 10, color: "#9ca3af", fontSize: 12, fontWeight: "bold" },
  
  googleBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#fff", height: 50, borderRadius: 10, borderWidth: 1, borderColor: "#e5e7eb" },
  googleBtnText: { fontSize: 14, fontWeight: "600", color: "#374151", marginLeft: 10 },
  
  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 30 },
  footerText: { fontSize: 13, color: "#6b7280" },
  registerText: { fontSize: 13, color: "#2563eb", fontWeight: "bold" },
});