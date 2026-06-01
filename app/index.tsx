import React, { useEffect } from "react";
import { View, ActivityIndicator, Image, StyleSheet, Text } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import api from "@/src/services/api";

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      // 1. Ambil token dari memori HP
      const token = await AsyncStorage.getItem("userToken");

      if (!token) {
        // Jika tidak ada token, lempar ke Login setelah 2 detik
        setTimeout(() => router.replace("/(auth)/login"), 2000);
        return;
      }

      // 2. Jika ada token, verifikasi ke rute Laravel /me (yang ada di gambar route kamu)
      const response = await api.get("/me");

      if (response.status === 200) {
        // Token valid! Masuk ke Beranda
        router.replace("/(tabs)");
      }
    } catch (error: any) {
      // Jika token expired atau error, hapus token dan minta login ulang
      await AsyncStorage.removeItem("userToken");
      router.replace("/(auth)/login");
    }
  };

  return (
    <View style={styles.container}>
      {/* Ganti dengan Logo PondasiKita kamu */}
      <View style={styles.logoCircle}>
        <Image 
          source={{ uri: 'https://pondasikita.com/assets/img/logo.png' }} // Sesuaikan URL logo aslimu
          style={styles.logo}
        />
      </View>
      <Text style={styles.brand}>PONDASIKITA</Text>
      <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 20 }} />
      <Text style={styles.version}>v1.0.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
  logoCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: "#f8fafc", justifyContent: "center", alignItems: "center", elevation: 5, shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 10 },
  logo: { width: 80, height: 80, resizeMode: "contain" },
  brand: { marginTop: 20, fontSize: 24, fontWeight: "900", color: "#2563eb", letterSpacing: 2 },
  version: { position: "absolute", bottom: 40, color: "#9ca3af", fontSize: 12 },
});