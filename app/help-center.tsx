import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HelpCenterScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: "Bagaimana cara melakukan pesanan?",
      answer: "Anda dapat mencari produk material yang dibutuhkan, masukkan ke keranjang, lalu lanjutkan ke halaman Checkout. Pilih alamat dan metode pengiriman, lalu lakukan pembayaran."
    },
    {
      id: 2,
      question: "Apakah saya bisa membatalkan pesanan?",
      answer: "Pesanan dapat dibatalkan selama penjual belum memproses atau mengirimkan barang. Silakan cek menu 'Pesanan Saya' untuk melihat status terkini."
    },
    {
      id: 3,
      question: "Berapa lama waktu pengiriman?",
      answer: "Waktu pengiriman bergantung pada metode pengiriman yang dipilih. Menggunakan Armada Toko biasanya dikirim pada hari yang sama atau H+1, sedangkan Ekspedisi mengikuti estimasi kurir (1-3 hari)."
    },
    {
      id: 4,
      question: "Bagaimana sistem pengembalian dana (Refund)?",
      answer: "Pengembalian dana akan diproses jika pesanan dibatalkan atau barang yang diterima tidak sesuai (wajib menyertakan video unboxing). Dana akan dikembalikan ke saldo akun atau rekening Anda dalam waktu 1-3 hari kerja."
    }
  ];

  const handleContactCS = () => {
    // Ganti dengan nomor WhatsApp CS PondasiKita
    Linking.openURL("whatsapp://send?text=Halo CS PondasiKita, saya butuh bantuan...&phone=+6281234567890");
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pusat Bantuan</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94a3b8" />
          <TextInput 
            style={styles.searchInput}
            placeholder="Cari topik bantuan..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Contact Support Section */}
        <View style={styles.contactCard}>
          <Text style={styles.sectionTitle}>Butuh Bantuan Langsung?</Text>
          <Text style={styles.contactDesc}>Tim Customer Service kami siap membantu Anda setiap hari pukul 08:00 - 17:00.</Text>
          <TouchableOpacity style={styles.waButton} onPress={handleContactCS}>
            <Ionicons name="logo-whatsapp" size={20} color="#fff" />
            <Text style={styles.waButtonText}>Hubungi via WhatsApp</Text>
          </TouchableOpacity>
        </View>

        {/* FAQ Section */}
        <Text style={[styles.sectionTitle, { marginTop: 20, marginBottom: 10 }]}>Pertanyaan Populer</Text>
        {faqs.map((faq) => (
          <TouchableOpacity 
            key={faq.id} 
            style={styles.faqCard}
            onPress={() => setExpandedId(expandedId === faq.id ? null : faq.id)}
            activeOpacity={0.7}
          >
            <View style={styles.faqHeader}>
              <Text style={styles.faqQuestion}>{faq.question}</Text>
              <Ionicons 
                name={expandedId === faq.id ? "chevron-up" : "chevron-down"} 
                size={20} 
                color="#64748b" 
              />
            </View>
            {expandedId === faq.id && (
              <Text style={styles.faqAnswer}>{faq.answer}</Text>
            )}
          </TouchableOpacity>
        ))}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f8fafc" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e2e8f0" },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b" },
  content: { padding: 15, paddingBottom: 40 },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 15, borderRadius: 12, borderWidth: 1, borderColor: "#e2e8f0", height: 50, marginBottom: 20 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: "#1e293b" },
  contactCard: { backgroundColor: "#fff", padding: 20, borderRadius: 16, borderWidth: 1, borderColor: "#e2e8f0", elevation: 2, shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 5 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", color: "#1e293b", marginBottom: 8 },
  contactDesc: { fontSize: 13, color: "#64748b", lineHeight: 20, marginBottom: 15 },
  waButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#10b981", paddingVertical: 12, borderRadius: 10 },
  waButtonText: { color: "#fff", fontWeight: "bold", fontSize: 14, marginLeft: 8 },
  faqCard: { backgroundColor: "#fff", borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: "#e2e8f0", overflow: "hidden" },
  faqHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 15 },
  faqQuestion: { fontSize: 14, fontWeight: "600", color: "#334155", flex: 1, marginRight: 10 },
  faqAnswer: { fontSize: 13, color: "#64748b", lineHeight: 22, paddingHorizontal: 15, paddingBottom: 15, borderTopWidth: 1, borderTopColor: "#f1f5f9", paddingTop: 10 }
});