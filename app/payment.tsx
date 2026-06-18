import React, { useState } from 'react';
import { StyleSheet, View, ActivityIndicator, SafeAreaView, TouchableOpacity, Text } from 'react-native';
import { WebView } from 'react-native-webview';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function PaymentScreen() {
  const { url } = useLocalSearchParams(); // Menangkap link Snap Midtrans dari halaman Checkout
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  // Fungsi untuk memantau pergerakan URL di dalam WebView
  const handleNavigationStateChange = (navState: any) => {
    const currentUrl = navState.url;
    
    // Cegat jika URL sudah berubah menjadi link web PondasiKita/pesanan
    // (Bisa juga ditambahkan parameter settlement sebagai lapisan keamanan ganda)
    if (
        currentUrl.includes('pondasikita.com/pesanan') || 
        currentUrl.includes('transaction_status=settlement') ||
        currentUrl.includes('transaction_status=capture')
    ) {
      // Pembayaran sukses! Lempar user ke halaman Riwayat Pesanan mobile
      router.replace('/orders');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pembayaran</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={{ marginTop: 10 }}>Memuat sistem pembayaran...</Text>
        </View>
      )}

      {/* Menampilkan WebView Midtrans jika URL ada */}
      {url ? (
        <WebView
          source={{ uri: url as string }}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={handleNavigationStateChange}
          style={{ flex: 1 }}
        />
      ) : (
        <View style={styles.loadingContainer}>
          <Text style={{ marginTop: 10, color: 'red' }}>URL Pembayaran tidak ditemukan!</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderColor: '#f0f0f0' },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: 'bold' },
  loadingContainer: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.9)', zIndex: 10 },
});