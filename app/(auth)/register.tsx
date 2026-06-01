import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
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

export default function RegisterScreen() {
  const router = useRouter();

  // State Form Input
  const [nama, setNama] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  
  // State UI
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // State Pesan Balasan (Inline Text)
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRegister = async () => {
    // Reset pesan setiap kali tombol ditekan
    setErrorMessage("");
    setSuccessMessage("");

    // 1. Cek apakah ada form yang masih kosong
    if (!nama || !username || !email || !password || !passwordConfirmation) {
      setErrorMessage("Semua kolom data wajib diisi!");
      return;
    }

    // 2. Validasi Kriteria Password
    if (password.length < 8) {
      setErrorMessage("Kata sandi minimal harus 8 karakter!");
      return;
    }

    // 3. Validasi Kecocokan Password
    if (password !== passwordConfirmation) {
      setErrorMessage("Konfirmasi password tidak cocok dengan password awal!");
      return;
    }

    setLoading(true);
    try {
      // 4. Siapkan data untuk dikirim ke Laravel
      const payload = {
        nama: nama,
        username: username,
        email: email,
        password: password,
        password_confirmation: passwordConfirmation, 
      };

      await api.post("/register", payload);

      // 5. Jika sukses, tampilkan teks hijau
      setSuccessMessage("Pendaftaran Berhasil! 🎉 Mengalihkan ke halaman login...");
      
      // 6. Logika Sempurna: Beri jeda 2 detik (2000ms), lalu otomatis pindah halaman
      setTimeout(() => {
        router.push("/(auth)/login");
      }, 2000);
      
    } catch (error: any) {
      // 7. Tangkap penolakan dari Laravel (Error 422 Validasi atau lainnya)
      let errorMsg = "Terjadi kesalahan pada server.";
      
      if (error.response?.data?.errors) {
        const firstErrorKey = Object.keys(error.response.data.errors)[0];
        errorMsg = error.response.data.errors[firstErrorKey][0];
      } else if (error.response?.data?.message) {
        errorMsg = error.response.data.message;
      }

      // Tampilkan teks merah
      setErrorMessage(errorMsg);
      setLoading(false); // Matikan loading hanya jika error (kalo sukses biarin loading buat transisi)
    } 
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
          
          {/* Tombol Back */}
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Daftar Akun Baru</Text>
            <Text style={styles.subtitle}>Lengkapi data di bawah ini untuk bergabung dengan PondasiKita.</Text>
          </View>

          {/* Form Registrasi */}
          <View style={styles.formContainer}>
            
            <Text style={styles.inputLabel}>Nama Lengkap</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none" } as any]}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor="#999"
                value={nama}
                onChangeText={setNama}
                editable={!successMessage ? true : false} // Kunci input kalau udah sukses
              />
            </View>

            <Text style={styles.inputLabel}>Username</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="at-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none" } as any]}
                placeholder="Buat username unik"
                placeholderTextColor="#999"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
                editable={!successMessage ? true : false}
              />
            </View>

            <Text style={styles.inputLabel}>Email</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none" } as any]}
                placeholder="Masukkan alamat email aktif"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                editable={!successMessage ? true : false}
              />
            </View>

            <Text style={styles.inputLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none", flex: 1 } as any]}
                placeholder="Buat password (min. 8 karakter)"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                editable={!successMessage ? true : false}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={{ padding: 5 }}>
                <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={20} color="#666" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Konfirmasi Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#666" style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { outlineStyle: "none", flex: 1 } as any]}
                placeholder="Ketik ulang password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                value={passwordConfirmation}
                onChangeText={setPasswordConfirmation}
                editable={!successMessage ? true : false}
              />
            </View>

            {/* AREA PESAN NOTIFIKASI (ERROR MERAH / SUKSES HIJAU) */}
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

            {/* Tombol Register */}
            <TouchableOpacity 
              style={[styles.registerBtn, successMessage ? { backgroundColor: "#10b981" } : null]} 
              onPress={handleRegister}
              disabled={loading || !!successMessage}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.registerBtnText}>
                  {successMessage ? "Berhasil Mendaftar" : "Daftar Sekarang"}
                </Text>
              )}
            </TouchableOpacity>

          </View>

          {/* Navigasi ke Login */}
          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Sudah punya akun? </Text>
            <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
              <Text style={styles.loginText}>Masuk di sini</Text>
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
  
  backBtn: { position: "absolute", top: 20, left: 20, zIndex: 10, padding: 5 },

  headerContainer: { marginTop: 60, marginBottom: 30 },
  title: { fontSize: 24, fontWeight: "bold", color: "#1f2937", marginBottom: 8 },
  subtitle: { fontSize: 13, color: "#6b7280", lineHeight: 20 },

  formContainer: { width: "100%" },
  inputLabel: { fontSize: 13, fontWeight: "600", color: "#4b5563", marginBottom: 8 },
  inputWrapper: { flexDirection: "row", alignItems: "center", backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, marginBottom: 15, paddingHorizontal: 12, height: 50 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: "100%", fontSize: 14, color: "#1f2937" },
  
  registerBtn: { backgroundColor: "#2563eb", height: 50, borderRadius: 10, justifyContent: "center", alignItems: "center", elevation: 2, marginTop: 15 },
  registerBtnText: { color: "#fff", fontSize: 15, fontWeight: "bold" },

  // Styling Box Notifikasi
  errorBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#fef2f2", padding: 12, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: "#fecaca" },
  errorText: { color: "#ef4444", fontSize: 13, marginLeft: 8, flex: 1, fontWeight: "500" },
  
  successBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#ecfdf5", padding: 12, borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: "#a7f3d0" },
  successText: { color: "#10b981", fontSize: 13, marginLeft: 8, flex: 1, fontWeight: "500" },

  footerRow: { flexDirection: "row", justifyContent: "center", marginTop: 40 },
  footerText: { fontSize: 13, color: "#6b7280" },
  loginText: { fontSize: 13, color: "#2563eb", fontWeight: "bold" },
});