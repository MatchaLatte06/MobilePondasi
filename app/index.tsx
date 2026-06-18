import api from "@/src/services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function SplashScreen() {
  const router = useRouter();

  // 1. Inisialisasi Nilai Animasi
  const bar1 = useRef(new Animated.Value(0)).current;
  const bar2 = useRef(new Animated.Value(0)).current;
  const bar3 = useRef(new Animated.Value(0)).current;
  
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Jalankan efek animasi UI
    startAnimations();
    // Jalankan pengecekan token ke sistem Backend
    checkLoginStatus();
  }, []);

  // ==========================================
  // FUNGSI ANIMASI UI
  // ==========================================
  const startAnimations = () => {
    // Animasi Teks (Fade In & Slide Up)
    Animated.parallel([
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 1000,
        delay: 300,
        useNativeDriver: true,
      }),
      Animated.timing(textTranslateY, {
        toValue: 0,
        duration: 1000,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    // Animasi Pilar Bangunan (Looping & Staggered)
    const animateBar = (anim: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, {
            toValue: 1,
            duration: 600,
            delay: delay,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateBar(bar1, 0);
    animateBar(bar2, 150);
    animateBar(bar3, 300);
  };

  // ==========================================
  // FUNGSI LOGIKA LOGIN & TOKEN
  // ==========================================
  const checkLoginStatus = async () => {
    try {
      // 1. Ambil token dari memori HP
      const token = await AsyncStorage.getItem("userToken");

      if (!token) {
        // Jika tidak ada token, biarkan user menikmati animasi 2.5 detik lalu lempar ke Login
        setTimeout(() => router.replace("/(auth)/login"), 2500);
        return;
      }

      // 2. Jika ada token, verifikasi ke rute Laravel /me
      const response = await api.get("/me");

      if (response.status === 200) {
        // Token valid! Jeda 1.5 detik agar transisi mulus, lalu masuk ke Beranda
        setTimeout(() => router.replace("/(tabs)"), 1500);
      }
    } catch (error: any) {
      // Jika token expired atau error, hapus token dan lempar ke login
      await AsyncStorage.removeItem("userToken");
      setTimeout(() => router.replace("/(auth)/login"), 1500);
    }
  };

  // Fungsi Mengubah Nilai Animasi ke Gaya Transformasi CSS
  const getBarStyle = (anim: Animated.Value) => {
    const translateY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, -25], // Puncak lompatan pilar
    });
    
    const scaleY = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [1, 1.8], // Pilar akan memanjang (stretch)
    });

    const backgroundColor = anim.interpolate({
        inputRange: [0, 1],
        outputRange: ["#3b82f6", "#60a5fa"] // Biru tua ke Biru terang
    });

    return {
      transform: [{ translateY }, { scaleY }],
      backgroundColor,
    };
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.centerContent}>
        
        {/* ANIMASI PILAR FONDASI (Pengganti Activity Indicator) */}
        <View style={styles.barsContainer}>
          <Animated.View style={[styles.bar, getBarStyle(bar1)]} />
          <Animated.View style={[styles.bar, getBarStyle(bar2)]} />
          <Animated.View style={[styles.bar, getBarStyle(bar3)]} />
        </View>

        {/* TEKS APLIKASI */}
        <Animated.View 
          style={{ 
            opacity: textOpacity, 
            transform: [{ translateY: textTranslateY }],
            alignItems: "center"
          }}
        >
          <Text style={styles.title}>Pondasi<Text style={styles.titleHighlight}>Kita</Text></Text>
          <Text style={styles.subtitle}>Premium B2B Marketplace</Text>
        </Animated.View>

      </View>

      {/* FOOTER VERSI */}
      <View style={styles.footer}>
        <Text style={styles.versionText}>Versi 1.0.0</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0f172a", // Slate Dark Background
    justifyContent: "center",
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  barsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    height: 60,
    gap: 8,
    marginBottom: 40,
  },
  bar: {
    width: 14,
    height: 20,
    borderRadius: 8,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: "#ffffff",
    letterSpacing: 1,
  },
  titleHighlight: {
    color: "#3b82f6",
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94a3b8",
    marginTop: 8,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  footer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  versionText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "bold",
  },
});