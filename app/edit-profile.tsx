import api from "@/src/services/api";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function EditProfileScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alamatUtama, setAlamatUtama] = useState<any>(null);

  // State untuk Notifikasi Inline (Bukan Alert Pop-up)
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | null, text: string }>({ type: null, text: '' });

  // State Form Profil
  const [profile, setProfile] = useState({
    nama: "",
    username: "",
    email: "",
    no_telepon: "",
    avatar_url: "",
  });

  const fetchUserData = async () => {
    try {
      const res = await api.get("/me");
      if (res.data && res.data.user) {
        const u = res.data.user;
        setProfile({
          nama: u.nama || u.name || "",
          username: u.username || "",
          email: u.email || "",
          no_telepon: u.no_telepon || u.telepon || "",
          avatar_url: u.profile_picture_url || "",
        });
      }

      try {
        const resAddr = await api.get("/addresses");
        if (resAddr.data && resAddr.data.status === "success") {
          const addresses = resAddr.data.data || [];
          const utama = addresses.find((a: any) => a.is_utama === 1) || (addresses.length > 0 ? addresses[0] : null);
          setAlamatUtama(utama);
        }
      } catch (e) {
        setAlamatUtama(null);
      }

    } catch (error) {
      console.log("Gagal memuat profil:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setStatusMsg({ type: null, text: '' }); // Reset pesan saat masuk halaman
      fetchUserData();
    }, [])
  );

  const handleUpdateProfile = async () => {
    // Reset pesan sebelumnya
    setStatusMsg({ type: null, text: '' });

    if (!profile.nama || !profile.email) {
      setStatusMsg({ type: 'error', text: 'Nama Lengkap dan Email wajib diisi.' });
      return;
    }
    
    setSaving(true);
    try {
      const res = await api.post("/profile/update", {
         nama: profile.nama,
         email: profile.email,
         no_telepon: profile.no_telepon || ""
      });

      if (res.data && res.data.status === 'success') {
         setStatusMsg({ type: 'success', text: res.data.message || 'Data profil Anda berhasil diperbarui.' });
         
         // Beri waktu 1.5 detik agar user bisa membaca pesan sukses, lalu otomatis kembali
         setTimeout(() => {
            router.back();
         }, 1500);
      }

    } catch (error: any) {
      const errorData = error.response?.data;
      let errMsg = errorData?.message || "Gagal memperbarui profil.";
      
      if (errorData?.errors) {
         errMsg = Object.values(errorData.errors).flat().join('\n');
      }
      
      setStatusMsg({ type: 'error', text: errMsg });
    } finally {
      setSaving(false);
    }
  };

  const getAvatarUrl = () => {
    if (profile.avatar_url) return profile.avatar_url;
    const nameStr = profile.nama || profile.username || "User";
    return `https://ui-avatars.com/api/?name=${nameStr}&background=eff6ff&color=2563eb&bold=true&rounded=true&size=200`;
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ubah Profil</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* BAGIAN FOTO PROFIL */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarContainer}>
            <Image source={{ uri: getAvatarUrl() }} style={styles.avatarImage} />
            <TouchableOpacity style={styles.editAvatarBadge} onPress={() => setStatusMsg({ type: 'error', text: 'Fitur ubah foto menyusul' })}>
              <Ionicons name="camera" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.usernameText}>@{profile.username || "pengguna"}</Text>
        </View>

        {/* NOTIFIKASI PESAN (INLINE) */}
        {statusMsg.type && (
          <View style={[styles.statusBanner, statusMsg.type === 'success' ? styles.bannerSuccess : styles.bannerError]}>
            <Ionicons 
              name={statusMsg.type === 'success' ? "checkmark-circle" : "warning"} 
              size={20} 
              color={statusMsg.type === 'success' ? "#15803d" : "#b91c1c"} 
            />
            <Text style={[styles.statusText, statusMsg.type === 'success' ? styles.textSuccess : styles.textError]}>
              {statusMsg.text}
            </Text>
          </View>
        )}

        {/* SECTION 1: FORM DATA DIRI */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="person-circle-outline" size={20} color="#2563eb" />
            <Text style={styles.cardTitle}>Informasi Pribadi</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan nama lengkap"
              value={profile.nama}
              onChangeText={(text) => setProfile({ ...profile, nama: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: user@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={profile.email}
              onChangeText={(text) => setProfile({ ...profile, email: text })}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nomor Telepon / WhatsApp</Text>
            <TextInput
              style={styles.input}
              placeholder="Contoh: 081234567890"
              keyboardType="phone-pad"
              value={profile.no_telepon}
              onChangeText={(text) => setProfile({ ...profile, no_telepon: text })}
            />
          </View>

          <TouchableOpacity 
            style={[styles.btnPrimary, saving && styles.btnDisabled]} 
            onPress={handleUpdateProfile}
            disabled={saving}
          >
            {saving ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.btnText}>Simpan Perubahan</Text>}
          </TouchableOpacity>
        </View>

        {/* SECTION 2: ALAMAT PENGIRIMAN UTAMA */}
        <View style={styles.card}>
          <View style={[styles.cardHeader, { borderBottomWidth: 0, marginBottom: 5 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="location-outline" size={20} color="#10b981" />
              <Text style={styles.cardTitle}>Alamat Utama</Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/addresses")}>
              <Text style={styles.linkText}>Ubah</Text>
            </TouchableOpacity>
          </View>

          {alamatUtama ? (
            <View style={styles.addressBox}>
              <View style={styles.addressIconBox}>
                <FontAwesome5 name="building" size={14} color="#10b981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.addressLabelName}>{alamatUtama.label_alamat || 'Alamat'}</Text>
                <Text style={styles.addressDetailText} numberOfLines={2}>
                  {alamatUtama.alamat_lengkap}
                </Text>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.emptyAddressBox} onPress={() => router.push("/addresses")}>
              <Ionicons name="map-outline" size={24} color="#94a3b8" />
              <Text style={styles.emptyAddressText}>Belum ada alamat pengiriman diatur.</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* SECTION 3: KEAMANAN AKUN */}
        <View style={styles.card}>
          <View style={[styles.cardHeader, { borderBottomWidth: 0, marginBottom: 0 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Ionicons name="shield-checkmark-outline" size={20} color="#f59e0b" />
              <Text style={styles.cardTitle}>Keamanan Akun</Text>
            </View>
          </View>
          
          <Text style={styles.securityDesc}>
            Ubah kata sandi secara berkala untuk menjaga keamanan akun PondasiKita Anda.
          </Text>

          <TouchableOpacity 
            style={styles.btnNavigate} 
            onPress={() => router.push("/change-password")}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={styles.iconShieldBox}>
                <Ionicons name="key-outline" size={18} color="#ea580c" />
              </View>
              <Text style={styles.btnNavigateText}>Ubah Password Akun</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#ffffff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#f1f5f9", elevation: 2, zIndex: 10 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b" },
  
  scrollContent: { padding: 16, paddingBottom: 40 },
  
  // Avatar Styling
  avatarSection: { alignItems: "center", marginBottom: 20, marginTop: 10 },
  avatarContainer: { position: "relative" },
  avatarImage: { width: 90, height: 90, borderRadius: 45, borderWidth: 3, borderColor: "#ffffff", backgroundColor: "#f1f5f9" },
  editAvatarBadge: { position: "absolute", bottom: 0, right: 0, backgroundColor: "#2563eb", width: 28, height: 28, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#ffffff", elevation: 3 },
  usernameText: { fontSize: 13, fontWeight: "700", color: "#64748b", marginTop: 10, letterSpacing: 0.5 },

  // Status Banner Styling
  statusBanner: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, marginBottom: 16, borderWidth: 1 },
  bannerSuccess: { backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" },
  bannerError: { backgroundColor: "#fef2f2", borderColor: "#fecaca" },
  statusText: { flex: 1, marginLeft: 10, fontSize: 13, fontWeight: "600", lineHeight: 18 },
  textSuccess: { color: "#15803d" },
  textError: { color: "#b91c1c" },

  // Card Styling
  card: { backgroundColor: "#ffffff", borderRadius: 16, padding: 18, marginBottom: 16, borderWidth: 1, borderColor: "#e2e8f0", elevation: 1 },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 16, borderBottomWidth: 1, borderBottomColor: "#f1f5f9", paddingBottom: 12 },
  cardTitle: { fontSize: 14, fontWeight: "800", color: "#1e293b", marginLeft: 8 },
  linkText: { fontSize: 12, fontWeight: "bold", color: "#2563eb" },
  
  // Form Styling
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "700", color: "#475569", marginBottom: 6 },
  input: { backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: "#1e293b" },
  
  btnPrimary: { backgroundColor: "#2563eb", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 4, elevation: 2 },
  btnDisabled: { backgroundColor: "#94a3b8", elevation: 0 },
  btnText: { color: "#ffffff", fontSize: 14, fontWeight: "bold" },

  // Address Box
  addressBox: { flexDirection: "row", backgroundColor: "#f0fdf4", borderWidth: 1, borderColor: "#bbf7d0", borderRadius: 12, padding: 14, gap: 12, alignItems: "center", marginTop: 8 },
  addressIconBox: { width: 36, height: 36, borderRadius: 18, backgroundColor: "#ffffff", justifyContent: "center", alignItems: "center" },
  addressLabelName: { fontSize: 13, fontWeight: "bold", color: "#065f46", marginBottom: 2 },
  addressDetailText: { fontSize: 12, color: "#047857", lineHeight: 18 },
  
  emptyAddressBox: { flexDirection: "row", alignItems: "center", backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#e2e8f0", borderStyle: "dashed", borderRadius: 12, padding: 15, marginTop: 8, gap: 10 },
  emptyAddressText: { fontSize: 12, color: "#64748b", fontWeight: "600", flex: 1 },

  // Security Navigation
  securityDesc: { fontSize: 12, color: "#64748b", lineHeight: 18, marginBottom: 15, marginTop: 8 },
  btnNavigate: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff7ed", borderWidth: 1, borderColor: "#ffedd5", padding: 14, borderRadius: 12 },
  iconShieldBox: { width: 32, height: 32, borderRadius: 8, backgroundColor: "#ffedd5", justifyContent: "center", alignItems: "center", marginRight: 12 },
  btnNavigateText: { fontSize: 13, fontWeight: "bold", color: "#ea580c" }
});