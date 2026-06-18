import api from "@/src/services/api";
import { Ionicons, FontAwesome5 } from "@expo/vector-icons";
import { useRouter, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Linking
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CheckoutScreen() {
  const router = useRouter();
  const params = useLocalSearchParams(); 

  // ==========================================
  // 1. STATE ALAMAT & PENGIRIMAN
  // ==========================================
  const [addressType, setAddressType] = useState<"saved" | "manual">("saved");
  const [alamatUtama, setAlamatUtama] = useState<any>(null);
  const [manualForm, setManualForm] = useState({
    nama: "", telepon: "", alamat: "", area_id: "", 
    kecamatan: "", kota: "", provinsi: "", kodepos: "", lat: "", lng: ""
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAreaModal, setShowAreaModal] = useState(false);
  const [tipePengambilan, setTipePengambilan] = useState("kurir");

  // ==========================================
  // 2. STATE DATA KERANJANG & ONGKIR
  // ==========================================
  const [loading, setLoading] = useState(true);
  const [cartStores, setCartStores] = useState<any[]>([]); 
  const [totalProduk, setTotalProduk] = useState(0);
  const [shippingOptions, setShippingOptions] = useState<any>({}); 
  const [selectedCouriers, setSelectedCouriers] = useState<any>({}); 
  const [isFetchingRates, setIsFetchingRates] = useState(false);
  
  // STATE DUMMY PAYMENT (UNTUK PRESENTASI)
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("bca_va");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ==========================================
  // 3. FETCH DATA AWAL (Profil & Keranjang)
  // ==========================================
  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      if (!params.selected_items && !params.product_id) {
         setLoading(false); return; 
      }
      const resAddr = await api.get("/addresses");
      if (resAddr.data?.data) {
        const utama = resAddr.data.data.find((a: any) => a.is_utama === 1) || resAddr.data.data[0];
        setAlamatUtama(utama);
      }
      let selectedItemsParam = params.selected_items;
      if (Array.isArray(selectedItemsParam)) selectedItemsParam = selectedItemsParam.join(",");

      const resCart = await api.get("/checkout/data", {
        params: {
          selected_items: selectedItemsParam, 
          direct_purchase: params.direct_purchase, 
          product_id: params.product_id,
          jumlah: params.jumlah
        }
      }); 
      if (resCart.data?.stores) {
        setCartStores(resCart.data.stores);
        setTotalProduk(resCart.data.total_produk);
      }
    } catch (error) {
      console.log("Gagal memuat data checkout:", error);
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // 4. LOGIKA PENCARIAN BITESHIP (MANUAL)
  // ==========================================
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length >= 3) {
        setIsSearching(true);
        try {
          const res = await api.get(`/biteship/search?q=${searchQuery}`);
          if (res.data?.areas) setSearchResults(res.data.areas);
        } catch (error) { console.log("Error fetch Biteship", error); } 
        finally { setIsSearching(false); }
      } else {
        setSearchResults([]);
      }
    }, 600);
    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const selectArea = (area: any) => {
    setManualForm({
      ...manualForm, area_id: area.id, kecamatan: area.name,
      kota: area.administrative_division_level_2_name,
      provinsi: area.administrative_division_level_1_name,
      kodepos: area.postal_code,
    });
    setShowAreaModal(false);
    setSearchQuery("");
  };

  // ==========================================
  // 5. FETCH ONGKIR PER TOKO
  // ==========================================
  useEffect(() => {
    if (cartStores.length > 0) calculateShipping();
  }, [addressType, alamatUtama, manualForm.area_id, tipePengambilan]);

  const calculateShipping = async () => {
    if (tipePengambilan === "ambil_di_toko") {
      setShippingOptions({}); setSelectedCouriers({}); return;
    }
    const destAreaId = addressType === "saved" ? alamatUtama?.area_id : manualForm.area_id;
    if (!destAreaId) return;

    setIsFetchingRates(true);
    let newOptions: any = {}; let newSelected: any = {};
    try {
      const promises = cartStores.map(async (store) => {
        try {
          const res = await api.get(`/cek-ongkir`, {
            params: { tipe: tipePengambilan, toko_id: store.toko_id, origin: store.origin_area_id, destination: destAreaId, weight: store.weight, couriers: store.active_couriers }
          });
          if (res.data?.pricing && res.data.pricing.length > 0) {
            newOptions[store.toko_id] = res.data.pricing;
            const firstOpt = res.data.pricing[0];
            newSelected[store.toko_id] = `${firstOpt.company}_${firstOpt.price}`;
          } else { newOptions[store.toko_id] = []; }
        } catch (error) { newOptions[store.toko_id] = []; }
      });
      await Promise.all(promises);
      setShippingOptions(newOptions);
      setSelectedCouriers(newSelected);
    } finally { setIsFetchingRates(false); }
  };

  const getGrandTotal = () => {
    let totalOngkir = 0;
    Object.values(selectedCouriers).forEach((val: any) => {
      const price = parseInt(val.split("_")[1] || "0");
      totalOngkir += price;
    });
    return totalProduk + totalOngkir;
  };

  // ==========================================
  // 6. VALIDASI & MUNCULKAN DUMMY SNAP
  // ==========================================
  const triggerDummyPayment = () => {
    if (addressType === "manual" && (!manualForm.nama || !manualForm.alamat || !manualForm.area_id)) {
      Alert.alert("Perhatian", "Mohon lengkapi data penerima dan pilih area kecamatan.");
      return;
    }
    if (tipePengambilan !== "ambil_di_toko") {
      const allSelected = cartStores.every(store => selectedCouriers[store.toko_id]);
      if (!allSelected) {
        Alert.alert("Perhatian", "Terdapat toko yang belum dipilih atau tidak tersedia layanan kurirnya.");
        return;
      }
    }
    // Lolos Validasi -> Buka Modal Dummy
    setShowPaymentModal(true);
  };

  // ==========================================
  // 7. EKSEKUSI PEMBAYARAN KE BACKEND
  // ==========================================
  const executePayment = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        selected_items: params.selected_items,
        direct_purchase: params.direct_purchase,
        product_id: params.product_id,
        jumlah: params.jumlah,
        tipe_pengambilan: tipePengambilan,
        address_type: addressType,
        couriers: selectedCouriers, 
        manual_nama: manualForm.nama,
        manual_telepon: manualForm.telepon,
        manual_alamat: manualForm.alamat,
        manual_kecamatan: manualForm.kecamatan,
        manual_kota: manualForm.kota,
        // Kirim metode pembayaran dummy ke backend jika diperlukan
        payment_method: paymentMethod 
      };

      await api.post("/checkout", payload);
      
      // Simulasi loading gateway
      setTimeout(() => {
        setShowPaymentModal(false);
        setIsSubmitting(false);
        Alert.alert("Pembayaran Berhasil!", "Pesanan Anda sedang diproses oleh toko.", [
          { text: "Lihat Pesanan", onPress: () => router.replace("/(tabs)") }
        ]);
      }, 1500);

    } catch (error: any) {
      setIsSubmitting(false);
      setShowPaymentModal(false);
      Alert.alert("Gagal Checkout", error.response?.data?.message || "Terjadi kesalahan sistem saat memproses pembayaran.");
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f8fafc" }}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={{ marginTop: 10, color: "#64748b", fontWeight: "bold" }}>Memuat detail pesanan...</Text>
      </SafeAreaView>
    );
  }

  if (cartStores.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f8fafc" }}>
        <Ionicons name="cart-outline" size={60} color="#cbd5e1" />
        <Text style={{ marginTop: 10, color: "#64748b", fontWeight: "bold" }}>Data pesanan tidak ditemukan.</Text>
        <TouchableOpacity style={{ marginTop: 20, padding: 10, backgroundColor: "#2563eb", borderRadius: 8 }} onPress={() => router.back()}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout Aman</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* ALAMAT TUJUAN */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>1. Alamat Tujuan</Text>
          <TouchableOpacity style={[styles.addressCard, addressType === "saved" && styles.addressCardActive]} onPress={() => setAddressType("saved")}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={styles.addressLabel}><Ionicons name="home" color="#3b82f6" /> Alamat Profil</Text>
              {addressType === "saved" && <Ionicons name="checkmark-circle" size={20} color="#2563eb" />}
            </View>
            {alamatUtama ? (
              <View style={{ marginTop: 8 }}>
                <Text style={{ fontWeight: "bold", color: "#1e293b" }}>{alamatUtama.nama_penerima} <Text style={{ fontWeight: "normal", color: "#64748b" }}>({alamatUtama.telepon_penerima})</Text></Text>
                <Text style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>{alamatUtama.alamat_lengkap}</Text>
              </View>
            ) : (
              <Text style={{ color: "#ef4444", fontSize: 13, marginTop: 5 }}>Belum ada alamat tersimpan.</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={[styles.addressCard, addressType === "manual" && styles.addressCardActive]} onPress={() => setAddressType("manual")}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={styles.addressLabel}><Ionicons name="location" color="#64748b" /> Kirim ke Alamat Lain</Text>
              {addressType === "manual" && <Ionicons name="checkmark-circle" size={20} color="#2563eb" />}
            </View>
          </TouchableOpacity>

          {addressType === "manual" && (
            <View style={styles.manualFormContainer}>
              <TextInput style={styles.input} placeholder="Nama Penerima" value={manualForm.nama} onChangeText={(t) => setManualForm({...manualForm, nama: t})} />
              <TextInput style={styles.input} placeholder="Nomor Telepon" keyboardType="phone-pad" value={manualForm.telepon} onChangeText={(t) => setManualForm({...manualForm, telepon: t})} />
              <TouchableOpacity style={styles.searchAreaBtn} onPress={() => setShowAreaModal(true)}>
                <Ionicons name="search" size={18} color="#2563eb" />
                <Text style={{ flex: 1, marginLeft: 8, color: manualForm.kecamatan ? "#1e293b" : "#94a3b8", fontWeight: "bold" }}>
                  {manualForm.kecamatan ? `${manualForm.kecamatan}, ${manualForm.kota}` : "Cari Area (Kecamatan/Kota)"}
                </Text>
              </TouchableOpacity>
              <TextInput style={[styles.input, { height: 80, textAlignVertical: "top" }]} multiline placeholder="Detail alamat lengkap (Jalan, RT/RW)" value={manualForm.alamat} onChangeText={(t) => setManualForm({...manualForm, alamat: t})} />
            </View>
          )}
        </View>

        {/* TIPE PENGIRIMAN */}
        <View style={styles.card}>
          <Text style={{ fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase", marginBottom: 8 }}>Tipe Pengiriman</Text>
          <View style={styles.pickerContainer}>
            <TouchableOpacity onPress={() => setTipePengambilan("kurir")} style={[styles.typeBtn, tipePengambilan === "kurir" && styles.typeBtnActive]}>
              <Text style={[styles.typeBtnText, tipePengambilan === "kurir" && {color: "#fff"}]}>Ekspedisi</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTipePengambilan("armada")} style={[styles.typeBtn, tipePengambilan === "armada" && styles.typeBtnActive]}>
              <Text style={[styles.typeBtnText, tipePengambilan === "armada" && {color: "#fff"}]}>Armada Toko</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setTipePengambilan("ambil_di_toko")} style={[styles.typeBtn, tipePengambilan === "ambil_di_toko" && styles.typeBtnActive]}>
              <Text style={[styles.typeBtnText, tipePengambilan === "ambil_di_toko" && {color: "#fff"}]}>Mandiri</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* LIST TOKO & BARANG */}
        {cartStores.map((store) => (
          <View key={store.toko_id} style={styles.storeCard}>
            <View style={styles.storeHeader}>
              <Ionicons name="storefront" size={16} color="#2563eb" />
              <Text style={{ fontWeight: "bold", fontSize: 14, marginLeft: 6 }}>{store.nama_toko}</Text>
            </View>
            <View style={{ padding: 15, backgroundColor: "#fff" }}>
              <Text style={{ fontSize: 13, fontWeight: "bold", color: "#1e293b" }}>Total Berat: {store.weight} gr</Text>
              <Text style={{ fontSize: 13, color: "#64748b", marginBottom: 15 }}>Subtotal Barang: Rp{store.subtotal?.toLocaleString('id-ID')}</Text>

              {store.items?.map((item: any, idx: number) => (
                <View key={idx} style={{ flexDirection: "row", marginBottom: 10, alignItems: "center" }}>
                   <View style={{ width: 40, height: 40, backgroundColor: "#f1f5f9", borderRadius: 8, justifyContent: "center", alignItems: "center", marginRight: 10 }}>
                      <Ionicons name="cube" size={20} color="#94a3b8" />
                   </View>
                   <View style={{ flex: 1 }}>
                     <Text style={{ fontSize: 12, fontWeight: "bold", color: "#1e293b" }} numberOfLines={1}>{item.nama_barang}</Text>
                     <Text style={{ fontSize: 11, color: "#64748b" }}>{item.jumlah} x Rp{item.harga.toLocaleString('id-ID')}</Text>
                   </View>
                </View>
              ))}

              {tipePengambilan !== "ambil_di_toko" && (
                <View style={styles.courierBox}>
                  <Text style={{ fontSize: 11, fontWeight: "bold", color: "#2563eb", textTransform: "uppercase", marginBottom: 8 }}>Pilih Layanan Kurir</Text>
                  {isFetchingRates ? (
                    <ActivityIndicator color="#2563eb" />
                  ) : shippingOptions[store.toko_id]?.length > 0 ? (
                    shippingOptions[store.toko_id].map((rate: any, index: number) => {
                      const value = `${rate.company}_${rate.price}`;
                      const isSelected = selectedCouriers[store.toko_id] === value;
                      return (
                        <TouchableOpacity 
                          key={index} 
                          style={[styles.rateOption, isSelected && styles.rateOptionActive]}
                          onPress={() => setSelectedCouriers({...selectedCouriers, [store.toko_id]: value})}
                        >
                          <View>
                            <Text style={{ fontWeight: "bold", color: isSelected ? "#1e3a8a" : "#1e293b", textTransform: "uppercase" }}>{rate.courier_name}</Text>
                            <Text style={{ fontSize: 11, color: "#64748b" }}>{rate.courier_service_name}</Text>
                          </View>
                          <Text style={{ fontWeight: "bold", color: "#2563eb" }}>Rp{rate.price.toLocaleString('id-ID')}</Text>
                        </TouchableOpacity>
                      )
                    })
                  ) : (
                    <Text style={{ color: "#ef4444", fontSize: 12 }}>Tidak ada layanan kurir ke tujuan ini.</Text>
                  )}
                </View>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* FOOTER CHECKOUT BUTTON */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 11, fontWeight: "bold", color: "#64748b", textTransform: "uppercase" }}>Total Pembayaran</Text>
          <Text style={{ fontSize: 22, fontWeight: "900", color: "#1e293b" }}>Rp{getGrandTotal().toLocaleString('id-ID')}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutBtn} onPress={triggerDummyPayment} disabled={isFetchingRates}>
           <Text style={styles.checkoutBtnText}>{isFetchingRates ? "Tunggu..." : "Bayar Sekarang"}</Text>
        </TouchableOpacity>
      </View>

      {/* MODAL PENCARIAN AREA BITESHIP */}
      <Modal visible={showAreaModal} animationType="slide" presentationStyle="pageSheet">
        {/* Konten Modal Area Tetap Sama */}
        <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
          <View style={{ padding: 15, backgroundColor: "#fff", borderBottomWidth: 1, borderColor: "#e2e8f0", flexDirection: "row", alignItems: "center" }}>
            <TouchableOpacity onPress={() => setShowAreaModal(false)} style={{ padding: 5, marginRight: 10 }}><Ionicons name="close" size={24} color="#1e293b" /></TouchableOpacity>
            <TextInput style={{ flex: 1, backgroundColor: "#f1f5f9", padding: 12, borderRadius: 10, fontWeight: "bold" }} placeholder="Ketik minimal 3 huruf (Cth: Cicendo)" autoFocus value={searchQuery} onChangeText={setSearchQuery} />
          </View>
          <ScrollView>
            {isSearching ? <ActivityIndicator style={{ marginTop: 20 }} color="#2563eb" /> : 
              searchResults.map((area, idx) => (
                <TouchableOpacity key={idx} style={styles.areaResultItem} onPress={() => selectArea(area)}>
                  <Text style={{ fontWeight: "bold", color: "#1e293b", fontSize: 15 }}>{area.name}</Text>
                  <Text style={{ color: "#64748b", fontSize: 13 }}>{area.administrative_division_level_2_name}, {area.administrative_division_level_1_name}</Text>
                </TouchableOpacity>
              ))
            }
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* ========================================== */}
      {/* MODAL DUMMY SNAP PAYMENT (UNTUK PRESENTASI) */}
      {/* ========================================== */}
      <Modal visible={showPaymentModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.paymentModalContainer}>
            
            {/* Header Modal */}
            <View style={styles.paymentHeader}>
              <View>
                <Text style={{ fontSize: 12, color: "#64748b", fontWeight: "bold", textTransform: "uppercase" }}>PondasiKita Gateway</Text>
                <Text style={{ fontSize: 18, fontWeight: "900", color: "#1e293b" }}>Pembayaran</Text>
              </View>
              <TouchableOpacity onPress={() => !isSubmitting && setShowPaymentModal(false)}>
                <Ionicons name="close-circle" size={28} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            {/* Nominal Total */}
            <View style={styles.totalPaymentBox}>
              <Text style={{ fontSize: 14, color: "#fff", marginBottom: 4 }}>Total Tagihan</Text>
              <Text style={{ fontSize: 28, fontWeight: "900", color: "#fff" }}>Rp{getGrandTotal().toLocaleString('id-ID')}</Text>
            </View>

            {/* Pilihan Metode Pembayaran Dummy */}
            <Text style={{ fontSize: 14, fontWeight: "bold", color: "#1e293b", marginBottom: 10, marginTop: 15 }}>Pilih Metode</Text>
            
            <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
              {/* Opsi 1: BCA */}
              <TouchableOpacity style={[styles.methodItem, paymentMethod === "bca_va" && styles.methodItemActive]} onPress={() => setPaymentMethod("bca_va")}>
                <Ionicons name="business" size={24} color={paymentMethod === "bca_va" ? "#2563eb" : "#64748b"} />
                <Text style={[styles.methodText, paymentMethod === "bca_va" && styles.methodTextActive]}>BCA Virtual Account</Text>
                {paymentMethod === "bca_va" && <Ionicons name="checkmark-circle" size={20} color="#2563eb" />}
              </TouchableOpacity>

              {/* Opsi 2: GoPay */}
              <TouchableOpacity style={[styles.methodItem, paymentMethod === "gopay" && styles.methodItemActive]} onPress={() => setPaymentMethod("gopay")}>
                <Ionicons name="wallet" size={24} color={paymentMethod === "gopay" ? "#10b981" : "#64748b"} />
                <Text style={[styles.methodText, paymentMethod === "gopay" && {color: "#10b981", fontWeight: "bold"}]}>GoPay</Text>
                {paymentMethod === "gopay" && <Ionicons name="checkmark-circle" size={20} color="#10b981" />}
              </TouchableOpacity>

              {/* Opsi 3: Indomaret */}
              <TouchableOpacity style={[styles.methodItem, paymentMethod === "minimarket" && styles.methodItemActive]} onPress={() => setPaymentMethod("minimarket")}>
                <Ionicons name="storefront" size={24} color={paymentMethod === "minimarket" ? "#ea580c" : "#64748b"} />
                <Text style={[styles.methodText, paymentMethod === "minimarket" && {color: "#ea580c", fontWeight: "bold"}]}>Indomaret / Alfamart</Text>
                {paymentMethod === "minimarket" && <Ionicons name="checkmark-circle" size={20} color="#ea580c" />}
              </TouchableOpacity>
            </ScrollView>

            {/* Tombol Eksekusi */}
            <TouchableOpacity 
              style={[styles.payNowBtn, isSubmitting && { backgroundColor: "#94a3b8" }]} 
              onPress={executePayment}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.payNowBtnText}>Konfirmasi Pembayaran</Text>
              )}
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f4f4f5" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#ffffff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e2e8f0" },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "800", color: "#1e293b" },
  scrollContent: { padding: 15, paddingBottom: 100 },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: "#e2e8f0" },
  cardTitle: { fontSize: 16, fontWeight: "900", color: "#1e293b", marginBottom: 15 },
  addressCard: { borderWidth: 2, borderColor: "#e2e8f0", borderRadius: 15, padding: 15, marginBottom: 10 },
  addressCardActive: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  addressLabel: { fontSize: 14, fontWeight: "bold", color: "#1e293b" },
  manualFormContainer: { backgroundColor: "#f8fafc", padding: 15, borderRadius: 15, marginTop: 5, borderWidth: 1, borderColor: "#e2e8f0" },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 12, marginBottom: 10, fontWeight: "500", color: "#1e293b" },
  searchAreaBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 10, padding: 15, marginBottom: 10 },
  pickerContainer: { flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 12, padding: 4 },
  typeBtn: { flex: 1, paddingVertical: 12, alignItems: "center", borderRadius: 10 },
  typeBtnActive: { backgroundColor: "#2563eb", shadowColor: "#000", shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  typeBtnText: { fontWeight: "bold", fontSize: 13, color: "#64748b" },
  storeCard: { backgroundColor: "#f8fafc", borderRadius: 20, marginBottom: 15, borderWidth: 1, borderColor: "#e2e8f0", overflow: "hidden" },
  storeHeader: { flexDirection: "row", alignItems: "center", backgroundColor: "#f1f5f9", padding: 15, borderBottomWidth: 1, borderColor: "#e2e8f0" },
  courierBox: { backgroundColor: "#eff6ff", borderWidth: 1, borderColor: "#bfdbfe", padding: 15, borderRadius: 15, marginTop: 10 },
  rateOption: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", padding: 12, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: "#e2e8f0" },
  rateOptionActive: { borderColor: "#2563eb", backgroundColor: "#e0e7ff" },
  footer: { position: "absolute", bottom: 0, left: 0, right: 0, backgroundColor: "#fff", borderTopWidth: 1, borderColor: "#e2e8f0", padding: 15, paddingBottom: 25, flexDirection: "row", alignItems: "center", elevation: 10 },
  checkoutBtn: { backgroundColor: "#1e293b", paddingVertical: 14, paddingHorizontal: 25, borderRadius: 12, minWidth: 140, alignItems: "center" },
  checkoutBtnText: { color: "#fff", fontWeight: "900", fontSize: 15 },
  areaResultItem: { padding: 15, borderBottomWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#fff" },

  // STYLE BARU UNTUK DUMMY PAYMENT SNAP
  modalOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.7)", justifyContent: "center", padding: 20 },
  paymentModalContainer: { backgroundColor: "#fff", borderRadius: 24, padding: 20, elevation: 20, shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 10 },
  paymentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  totalPaymentBox: { backgroundColor: "#1e293b", padding: 20, borderRadius: 16, alignItems: "center", marginBottom: 10 },
  methodItem: { flexDirection: "row", alignItems: "center", padding: 15, borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 12, marginBottom: 10, backgroundColor: "#f8fafc" },
  methodItemActive: { borderColor: "#2563eb", backgroundColor: "#eff6ff" },
  methodText: { flex: 1, marginLeft: 15, fontSize: 14, color: "#475569", fontWeight: "600" },
  methodTextActive: { color: "#2563eb", fontWeight: "bold" },
  payNowBtn: { backgroundColor: "#2563eb", padding: 16, borderRadius: 12, alignItems: "center", marginTop: 15 },
  payNowBtnText: { color: "#fff", fontSize: 16, fontWeight: "900" }
});