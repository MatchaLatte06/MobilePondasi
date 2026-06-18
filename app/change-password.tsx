import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChangePasswordScreen() {
  const router = useRouter();

  // 1: Konfirmasi Email & Minta OTP | 2: Input OTP | 3: Input Password Baru
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);

  // State Form
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // ==========================================
  // STEP 1: Konfirmasi Email & Minta OTP
  // ==========================================
  const handleRequestOtp = async () => {
    if (!email) {
      Alert.alert("Perhatian", "Mohon masukkan alamat email Anda terlebih dahulu.");
      return;
    }

    setLoading(true);
    try {
      // Tembak API beserta data email untuk dicocokkan di server
      const res = await api.post("/profile/request-otp", { email: email.trim() });
      
      if (res.data.otp_testing) {
        Alert.alert("Mode Testing", `OTP Anda adalah: ${res.data.otp_testing}`);
      } else {
        Alert.alert("Berhasil", "Kode OTP 6-Digit telah dikirim ke email Anda.");
      }
      
      setStep(2); // Lanjut ke input OTP
    } catch (error: any) {
      Alert.alert("Akses Ditolak", error.response?.data?.message || "Gagal meminta OTP.");
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // STEP 2: Verifikasi OTP secara lokal (Visual)
  // ==========================================
  const handleVerifyOtpLocal = () => {
    if (otp.length !== 6) {
      Alert.alert("Perhatian", "Kode OTP wajib diisi 6 digit angka.");
      return;
    }
    setStep(3); 
  };

  // ==========================================
  // STEP 3: Tembak OTP dan Password Baru ke API
  // ==========================================
  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      Alert.alert("Perhatian", "Mohon lengkapi form password baru.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Perhatian", "Konfirmasi password tidak cocok.");
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert("Perhatian", "Password minimal harus 8 karakter.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/profile/password-otp", {
        otp: otp,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      Alert.alert("Keamanan Akun", "Password Anda berhasil diubah! Silakan jaga kerahasiaan akun Anda.");
      router.back(); 
    } catch (error: any) {
      Alert.alert("Gagal", error.response?.data?.message || "Kode OTP salah atau sudah kedaluwarsa.");
      setStep(2); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => {
            if (step === 3) setStep(2);
            else if (step === 2) setStep(1);
            else router.back();
        }}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Keamanan Akun</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* ILUSTRASI ATAS */}
        <View style={styles.iconContainer}>
          <View style={styles.shieldCircle}>
            <Ionicons name="shield-checkmark" size={50} color="#ea580c" />
          </View>
          <Text style={styles.pageTitle}>Ubah Kata Sandi</Text>
          <Text style={styles.pageDesc}>
            Untuk melindungi akun PondasiKita, kami memerlukan verifikasi identitas sebelum mengganti kata sandi.
          </Text>
        </View>

        {/* ======================= */}
        {/* STEP 1: KONFIRMASI EMAIL & KIRIM OTP */}
        {/* ======================= */}
        {step === 1 && (
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Konfirmasi Email</Text>
            <Text style={styles.stepSub}>Masukkan email yang terdaftar pada akun Anda untuk menerima kode OTP.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Alamat Email</Text>
              <TextInput
                style={styles.input}
                placeholder="Contoh: zidan@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity 
              style={[styles.btnPrimary, loading && styles.btnDisabled]} 
              onPress={handleRequestOtp}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.btnText}>Kirim Kode OTP</Text>}
            </TouchableOpacity>
          </View>
        )}

        {/* ======================= */}
        {/* STEP 2: FORM INPUT OTP KHUSUS */}
        {/* ======================= */}
        {step === 2 && (
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Verifikasi Kode OTP</Text>
            <Text style={styles.stepSub}>Masukkan kode 6 digit yang dikirim ke <Text style={{fontWeight: 'bold', color: '#1e293b'}}>{email}</Text>.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kode OTP</Text>
              <TextInput
                style={[styles.input, { letterSpacing: 8, fontSize: 22, textAlign: 'center', fontWeight: 'bold' }]}
                placeholder="••••••"
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                autoFocus
              />
            </View>

            <TouchableOpacity 
              style={styles.btnPrimary} 
              onPress={handleVerifyOtpLocal}
            >
              <Text style={styles.btnText}>Lanjutkan</Text>
            </TouchableOpacity>

            <TouchableOpacity style={{ marginTop: 20, alignItems: 'center' }} onPress={handleRequestOtp} disabled={loading}>
              <Text style={{ fontSize: 13, color: '#2563eb', fontWeight: '600' }}>Belum menerima kode? Kirim Ulang</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ======================= */}
        {/* STEP 3: FORM PASSWORD BARU */}
        {/* ======================= */}
        {step === 3 && (
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" style={{ marginRight: 6 }} />
              <Text style={[styles.stepTitle, { marginBottom: 0 }]}>Buat Kata Sandi Baru</Text>
            </View>
            <Text style={[styles.stepSub, { marginTop: 4 }]}>Identitas terverifikasi. Silakan masukkan kata sandi baru Anda.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Kata Sandi Baru</Text>
              <TextInput
                style={styles.input}
                placeholder="Minimal 8 karakter"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
                autoFocus
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
              <TextInput
                style={styles.input}
                placeholder="Ulangi kata sandi baru"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <TouchableOpacity 
              style={[styles.btnWarning, loading && styles.btnDisabled]} 
              onPress={handleUpdatePassword}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="lock-closed" size={18} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.btnText}>Simpan Kata Sandi</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#ffffff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#f1f5f9", elevation: 2 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b" },
  
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  iconContainer: { alignItems: "center", marginTop: 20, marginBottom: 25 },
  shieldCircle: { width: 90, height: 90, borderRadius: 45, backgroundColor: "#fff7ed", justifyContent: "center", alignItems: "center", marginBottom: 15, borderWidth: 4, borderColor: "#ffedd5" },
  pageTitle: { fontSize: 20, fontWeight: "900", color: "#1e293b", marginBottom: 8 },
  pageDesc: { fontSize: 13, color: "#64748b", textAlign: "center", paddingHorizontal: 20, lineHeight: 20 },

  card: { backgroundColor: "#ffffff", borderRadius: 16, padding: 20, borderWidth: 1, borderColor: "#e2e8f0", elevation: 2, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
  
  stepTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b", marginBottom: 4 },
  stepSub: { fontSize: 12, color: "#64748b", marginBottom: 20, lineHeight: 18 },

  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "700", color: "#475569", marginBottom: 6 },
  input: { backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: "#1e293b" },
  
  btnPrimary: { backgroundColor: "#2563eb", paddingVertical: 14, borderRadius: 10, alignItems: "center", elevation: 2 },
  btnWarning: { backgroundColor: "#ea580c", paddingVertical: 14, borderRadius: 10, alignItems: "center", flexDirection: "row", justifyContent: "center", elevation: 2 },
  btnDisabled: { opacity: 0.6, elevation: 0 },
  btnText: { color: "#ffffff", fontSize: 15, fontWeight: "bold" },
});