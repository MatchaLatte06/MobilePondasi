import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TermsConditionsScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Syarat & Ketentuan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        <Text style={styles.lastUpdate}>Terakhir Diperbarui: 18 Juni 2026</Text>

        <Text style={styles.paragraph}>
          Selamat datang di PondasiKita. Syarat dan Ketentuan ini mengatur akses dan penggunaan Anda terhadap aplikasi dan layanan kami. Dengan mengakses atau menggunakan aplikasi ini, Anda setuju untuk terikat dengan Syarat & Ketentuan ini.
        </Text>

        <Text style={styles.heading}>1. Ketentuan Akun</Text>
        <Text style={styles.paragraph}>
          • Anda wajib memberikan informasi yang akurat dan lengkap saat mendaftar.{"\n"}
          • Anda bertanggung jawab penuh untuk menjaga kerahasiaan kata sandi dan akun Anda.{"\n"}
          • PondasiKita berhak untuk menangguhkan atau menghapus akun jika ditemukan pelanggaran terhadap syarat dan ketentuan ini.
        </Text>

        <Text style={styles.heading}>2. Transaksi dan Pembayaran</Text>
        <Text style={styles.paragraph}>
          • Semua harga produk yang tercantum di aplikasi adalah harga yang ditetapkan oleh Mitra Toko.{"\n"}
          • Pembeli wajib melakukan pembayaran sesuai dengan nominal tagihan yang mencakup harga produk, ongkos kirim, dan biaya layanan (jika ada).{"\n"}
          • Transaksi di luar sistem pembayaran PondasiKita tidak menjadi tanggung jawab kami.
        </Text>

        <Text style={styles.heading}>3. Pengiriman Barang</Text>
        <Text style={styles.paragraph}>
          • Pengiriman barang dapat dilakukan melalui kurir ekspedisi, armada toko, atau diambil secara mandiri oleh pembeli.{"\n"}
          • Keterlambatan pengiriman yang disebabkan oleh pihak ekspedisi atau kelalaian pembeli (salah alamat) sepenuhnya berada di luar tanggung jawab PondasiKita.
        </Text>

        <Text style={styles.heading}>4. Kebijakan Privasi</Text>
        <Text style={styles.paragraph}>
          PondasiKita berkomitmen melindungi data pribadi Anda. Data seperti nama, nomor telepon, dan alamat hanya akan digunakan untuk keperluan pemrosesan pesanan dan tidak akan dijual ke pihak ketiga tanpa izin Anda.
        </Text>

        <Text style={styles.heading}>5. Penyelesaian Sengketa</Text>
        <Text style={styles.paragraph}>
          Segala bentuk sengketa antara Pembeli dan Penjual (Mitra Toko) akan diselesaikan melalui musyawarah. Jika musyawarah tidak mencapai mufakat, PondasiKita dapat bertindak sebagai penengah untuk memberikan resolusi terbaik.
        </Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e2e8f0", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 3 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b" },
  content: { padding: 20, paddingBottom: 40 },
  lastUpdate: { fontSize: 12, color: "#64748b", fontStyle: "italic", marginBottom: 20 },
  heading: { fontSize: 15, fontWeight: "bold", color: "#1e293b", marginTop: 25, marginBottom: 10 },
  paragraph: { fontSize: 13, color: "#475569", lineHeight: 22, textAlign: "justify" }
});