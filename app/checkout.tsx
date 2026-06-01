import api from "@/src/services/api";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function CheckoutScreen() {
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [addressMethod, setAddressMethod] = useState<"profile" | "manual">("profile");

  // STATE BARU: Pilihan Pengiriman Dinamis
  const [shippingMethod, setShippingMethod] = useState("armada_toko");

  const [manualAddress, setManualAddress] = useState({
    nama: "",
    telepon: "",
    alamatLengkap: "",
    kota: "",
  });

  const [profileAddress, setProfileAddress] = useState({
    nama: "Moch Zidan Sudrajat",
    telepon: "081234567890",
    alamatLengkap: "Jl. Brigjen Katamso No. 37, Dangdeur",
    kota: "Kec. Subang, Kabupaten Subang, Jawa Barat 41211",
  });

  // DAFTAR OPSI PENGIRIMAN
  const shippingOptions = [
    { id: "armada_toko", name: "Armada Toko", cost: 45000, desc: "Dikirim langsung oleh armada toko (1-2 Hari)" },
    { id: "ambil_sendiri", name: "Ambil di Toko", cost: 0, desc: "Ambil material langsung ke lokasi toko" },
    { id: "kargo", name: "Kargo LTR / JTR", cost: 120000, desc: "Pengiriman barang berat antar kota/provinsi" },
  ];

  const loadCheckoutData = async () => {
    try {
      setLoading(true);
      const itemsJson = await AsyncStorage.getItem("checkout_items");
      if (itemsJson) {
        setOrderItems(JSON.parse(itemsJson));
      }

      const token = await AsyncStorage.getItem("userToken");
      if (token) {
        const res = await api.get("/me");
        if (res.data && res.data.user) {
          const u = res.data.user;
          setProfileAddress({
            nama: u.name || u.nama_lengkap || profileAddress.nama,
            telepon: u.telepon || u.no_hp || profileAddress.telepon,
            alamatLengkap: u.alamat || profileAddress.alamatLengkap,
            kota: u.kota || profileAddress.kota,
          });
        }
      }
    } catch (error) {
      console.log("Gagal memuat data checkout:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCheckoutData();
    }, [])
  );

  // KALKULASI REAL-TIME
  const barangTotal = orderItems.reduce((sum, item) => sum + (parseFloat(item.harga) * item.qty), 0);
  const totalBarangQty = orderItems.reduce((sum, item) => sum + item.qty, 0);
  
  // Ongkir diambil dari pilihan yang aktif
  const selectedShipping = shippingOptions.find(s => s.id === shippingMethod);
  const ongkir = selectedShipping ? selectedShipping.cost : 0;
  
  const totalPembayaran = barangTotal + ongkir;

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.center]}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, color: "#666" }}>Menyiapkan Pesanan...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* 1. ALAMAT PENGIRIMAN */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Alamat Pengiriman</Text>
          
          <View style={styles.methodContainer}>
            <TouchableOpacity
              style={[styles.methodBtn, addressMethod === "profile" && styles.methodBtnActive]}
              onPress={() => setAddressMethod("profile")}
            >
              <Ionicons name={addressMethod === "profile" ? "radio-button-on" : "radio-button-off"} size={16} color={addressMethod === "profile" ? "#2563eb" : "#9ca3af"} />
              <Text style={[styles.methodText, addressMethod === "profile" && styles.methodTextActive]}>Alamat Profil</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.methodBtn, addressMethod === "manual" && styles.methodBtnActive]}
              onPress={() => setAddressMethod("manual")}
            >
              <Ionicons name={addressMethod === "manual" ? "radio-button-on" : "radio-button-off"} size={16} color={addressMethod === "manual" ? "#2563eb" : "#9ca3af"} />
              <Text style={[styles.methodText, addressMethod === "manual" && styles.methodTextActive]}>Isi Manual</Text>
            </TouchableOpacity>
          </View>

          {addressMethod === "profile" ? (
            <View style={styles.addressBox}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
                <Ionicons name="location" size={16} color="#2563eb" style={{ marginRight: 6 }} />
                <Text style={styles.recipientName}>{profileAddress.nama}</Text>
                <View style={styles.mainBadge}><Text style={styles.mainBadgeText}>Utama</Text></View>
              </View>
              <Text style={styles.phoneText}>{profileAddress.telepon}</Text>
              <Text style={styles.addressText}>{profileAddress.alamatLengkap}</Text>
              <Text style={styles.addressText}>{profileAddress.kota}</Text>
            </View>
          ) : (
            <View style={styles.formContainer}>
              <Text style={styles.inputLabel}>Nama Penerima</Text>
              <TextInput style={[styles.input, { outlineStyle: "none" } as any]} placeholder="Masukkan nama penerima baru" value={manualAddress.nama} onChangeText={(text) => setManualAddress({ ...manualAddress, nama: text })} />

              <Text style={styles.inputLabel}>No. Telepon / WhatsApp</Text>
              <TextInput style={[styles.input, { outlineStyle: "none" } as any]} placeholder="Contoh: 08123456xxx" keyboardType="phone-pad" value={manualAddress.telepon} onChangeText={(text) => setManualAddress({ ...manualAddress, telepon: text })} />

              <Text style={styles.inputLabel}>Alamat Lengkap</Text>
              <TextInput style={[styles.input, styles.textArea, { outlineStyle: "none" } as any]} placeholder="Masukkan nama jalan, dll" multiline numberOfLines={3} value={manualAddress.alamatLengkap} onChangeText={(text) => setManualAddress({ ...manualAddress, alamatLengkap: text })} />

              <Text style={styles.inputLabel}>Kota / Kecamatan / Kode Pos</Text>
              <TextInput style={[styles.input, { outlineStyle: "none" } as any]} placeholder="Contoh: Kec. Subang..." value={manualAddress.kota} onChangeText={(text) => setManualAddress({ ...manualAddress, kota: text })} />
            </View>
          )}
        </View>

        {/* 2. RINCIAN PRODUK */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Rincian Produk</Text>
          {orderItems.length > 0 ? (
            orderItems.map((item, index) => (
              <View key={item.id || index} style={styles.productItem}>
                <View style={styles.storeTag}>
                  <Ionicons name="storefront-outline" size={12} color="#4b5563" />
                  <Text style={styles.storeName}>{item.nama_toko || "Mitra Toko"}</Text>
                </View>
                <Text style={styles.productName}>{item.nama_barang}</Text>
                <View style={styles.priceQtyRow}>
                  <Text style={styles.productPrice}>Rp {parseFloat(item.harga).toLocaleString("id-ID")}</Text>
                  <Text style={styles.productQty}>x{item.qty}</Text>
                </View>
                <View style={styles.itemDivider} />
              </View>
            ))
          ) : (
            <Text style={{ textAlign: "center", color: "#9ca3af", paddingVertical: 10 }}>Tidak ada produk yang di-checkout.</Text>
          )}
        </View>

        {/* 3. METODE PENGIRIMAN (BARU) */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Metode Pengiriman</Text>
          {shippingOptions.map((option) => (
             <TouchableOpacity
                key={option.id}
                style={[styles.shippingOptionBtn, shippingMethod === option.id && styles.shippingOptionBtnActive]}
                onPress={() => setShippingMethod(option.id)}
             >
                <View style={{flexDirection: 'row', alignItems: 'flex-start', flex: 1}}>
                   <Ionicons 
                      name={shippingMethod === option.id ? "radio-button-on" : "radio-button-off"} 
                      size={18} 
                      color={shippingMethod === option.id ? "#2563eb" : "#9ca3af"} 
                      style={{ marginTop: 2 }}
                   />
                   <View style={{marginLeft: 10, flex: 1}}>
                      <Text style={[styles.shippingOptionName, shippingMethod === option.id && styles.shippingOptionNameActive]}>{option.name}</Text>
                      <Text style={styles.shippingOptionDesc}>{option.desc}</Text>
                   </View>
                </View>
                <Text style={styles.shippingOptionCost}>
                  {option.cost === 0 ? "Gratis" : `Rp ${option.cost.toLocaleString('id-ID')}`}
                </Text>
             </TouchableOpacity>
          ))}
        </View>

        {/* 4. RINGKASAN PEMBAYARAN */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Ringkasan Pembayaran</Text>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Total Harga ({totalBarangQty} Barang)</Text>
            <Text style={styles.paymentValue}>Rp {barangTotal.toLocaleString("id-ID")}</Text>
          </View>
          <View style={styles.paymentRow}>
            <Text style={styles.paymentLabel}>Total Ongkos Kirim ({selectedShipping?.name})</Text>
            <Text style={styles.paymentValue}>Rp {ongkir.toLocaleString("id-ID")}</Text>
          </View>
          <View style={styles.totalDivider} />
          <View style={styles.paymentRow}>
            <Text style={[styles.paymentLabel, { fontWeight: "bold", color: "#1f2937" }]}>Total Tagihan</Text>
            <Text style={[styles.paymentValue, { fontWeight: "bold", color: "#ea580c", fontSize: 16 }]}>
              Rp {totalPembayaran.toLocaleString("id-ID")}
            </Text>
          </View>
        </View>

      </ScrollView>

      {/* BOTTOM ACTION BAR */}
      <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabelBottom}>Total Pembayaran:</Text>
          <Text style={styles.totalValueBottom}>Rp {totalPembayaran.toLocaleString("id-ID")}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.orderBtn, orderItems.length === 0 && { backgroundColor: "#9ca3af" }]}
          disabled={orderItems.length === 0}
          onPress={async () => {
            alert("Pesanan Dibuat! Mengalihkan ke sistem pembayaran...");
          }}
        >
          <Text style={styles.orderBtnText}>Buat Pesanan</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  center: { justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#f0f0f0", backgroundColor: "#fff" },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#333" },
  scrollContent: { padding: 15, backgroundColor: "#f5f5f5", paddingBottom: 100 },
  
  sectionCard: { backgroundColor: "#fff", borderRadius: 12, padding: 15, marginBottom: 15, elevation: 2, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 3 },
  sectionTitle: { fontSize: 14, fontWeight: "bold", color: "#1f2937", marginBottom: 12 },
  
  methodContainer: { flexDirection: "row", marginBottom: 15, borderBottomWidth: 1, borderBottomColor: "#f3f4f6", paddingBottom: 10 },
  methodBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingVertical: 6, borderRadius: 6 },
  methodBtnActive: { backgroundColor: "#eff6ff" },
  methodText: { fontSize: 12, fontWeight: "600", color: "#6b7280", marginLeft: 6 },
  methodTextActive: { color: "#2563eb" },

  addressBox: { backgroundColor: "#f8fafc", borderRadius: 8, padding: 12, borderWidth: 1, borderColor: "#e2e8f0" },
  recipientName: { fontSize: 13, fontWeight: "bold", color: "#1f2937" },
  mainBadge: { backgroundColor: "#e0f2fe", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 },
  mainBadgeText: { color: "#0369a1", fontSize: 9, fontWeight: "bold" },
  phoneText: { fontSize: 12, color: "#4b5563", marginBottom: 4 },
  addressText: { fontSize: 12, color: "#4b5563", lineHeight: 18 },

  formContainer: { marginTop: 5 },
  inputLabel: { fontSize: 11, fontWeight: "600", color: "#4b5563", marginBottom: 6 },
  input: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, color: "#333", marginBottom: 12 },
  textArea: { height: 70, textAlignVertical: "top" },

  productItem: { marginBottom: 10 },
  storeTag: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  storeName: { fontSize: 11, fontWeight: "bold", color: "#4b5563", marginLeft: 4 },
  productName: { fontSize: 13, color: "#1f2937" },
  priceQtyRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  productPrice: { fontSize: 13, fontWeight: "bold", color: "#333" },
  productQty: { fontSize: 12, color: "#6b7280" },
  itemDivider: { height: 1, backgroundColor: "#f3f4f6", marginTop: 10 },

  // STYLING PENGIRIMAN
  shippingOptionBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  shippingOptionBtnActive: { backgroundColor: '#f8fafc', borderRadius: 8, paddingHorizontal: 8, borderBottomWidth: 0, marginVertical: 4 },
  shippingOptionName: { fontSize: 13, fontWeight: 'bold', color: '#374151', marginBottom: 2 },
  shippingOptionNameActive: { color: '#2563eb' },
  shippingOptionDesc: { fontSize: 11, color: '#6b7280', lineHeight: 16 },
  shippingOptionCost: { fontSize: 13, fontWeight: 'bold', color: '#1f2937', marginLeft: 10 },

  paymentRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  paymentLabel: { fontSize: 12, color: "#4b5563" },
  paymentValue: { fontSize: 12, color: "#1f2937" },
  totalDivider: { height: 1, backgroundColor: "#e5e7eb", marginVertical: 8 },

  bottomBar: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 15, paddingVertical: 12, borderTopWidth: 1, borderTopColor: "#e5e7eb" },
  totalContainer: { flex: 1 },
  totalLabelBottom: { fontSize: 11, color: "#6b7280" },
  totalValueBottom: { fontSize: 16, fontWeight: "bold", color: "#ea580c", marginTop: 2 },
  orderBtn: { backgroundColor: "#2563eb", paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  orderBtnText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
});