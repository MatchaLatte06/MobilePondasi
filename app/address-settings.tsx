import api from "@/src/services/api"; // Pastikan API dipanggil
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

// 1. INPUT FIELD DI LUAR (Agar ngetik tidak lag/ke-reset)
const InputField = ({ label, placeholder, value, onChange, keyboardType = "default", flex = 1, required = false, editable = true }: any) => (
  <View style={[styles.inputGroup, { flex }]}>
    <Text style={styles.label}>
      {label} {required && <Text style={{color: '#ef4444'}}>*</Text>}
    </Text>
    <TextInput
      style={[styles.input, !editable && { backgroundColor: '#e2e8f0', color: '#64748b' }]}
      placeholder={placeholder}
      value={value}
      onChangeText={onChange}
      keyboardType={keyboardType}
      editable={editable}
    />
  </View>
);

export default function AddressSettingsScreen() {
  const router = useRouter();
  
  const [isMapVisible, setIsMapVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // --- STATE UNTUK BITESHIP ---
  const [searchQuery, setSearchQuery] = useState("");
  const [areaResults, setAreaResults] = useState([]);
  const [isLoadingArea, setIsLoadingArea] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const [address, setAddress] = useState({
    label: "Rumah",
    penerima: "",
    telepon: "",
    detail: "",
    rt: "",
    rw: "",
    desa: "",
    kecamatan: "",
    kota: "",
    kodepos: "",
    biteship_area_id: "", // WAJIB ditambahkan untuk hitung ongkir Biteship nanti
    latitude: "-6.571589", 
    longitude: "107.758736",
  });

  // --- FUNGSI CARI AREA BITESHIP ---
  const handleSearchArea = async (text: string) => {
    setSearchQuery(text);
    
    // Cari jika karakter lebih dari 3 agar tidak memberatkan server
    if (text.length < 3) {
      setShowDropdown(false);
      setAreaResults([]);
      return;
    }

    setShowDropdown(true);
    setIsLoadingArea(true);

    try {
      // PERHATIAN: Sangat disarankan menembak API Laravel kamu dulu, baru Laravel nembak ke Biteship untuk mengamankan API KEY Biteship-mu.
      // Contoh Endpoint di Laravel kamu: Route::get('/biteship/areas', [BiteshipController::class, 'searchArea']);
      const response = await api.get(`/biteship/areas?input=${text}`);
      
      // Asumsi response dari Biteship/Laravel: { areas: [...] }
      setAreaResults(response.data.areas || []);
    } catch (error) {
      console.log("Error fetch area biteship:", error);
    } finally {
      setIsLoadingArea(false);
    }
  };

  // --- FUNGSI PILIH AREA DARI DROPDOWN ---
  const selectArea = (item: any) => {
    setAddress({
      ...address,
      kota: item.administrative_division_level_2_name, // Kota/Kabupaten
      kecamatan: item.administrative_division_level_3_name, // Kecamatan
      kodepos: item.postal_code ? item.postal_code.toString() : "",
      biteship_area_id: item.id, // Simpan ID area ini!
    });
    setSearchQuery(`${item.administrative_division_level_3_name}, ${item.administrative_division_level_2_name}`);
    setShowDropdown(false);
  };

  // 2. FUNGSI SIMPAN REAL-TIME KE LARAVEL
  const handleSave = async () => {
    if (!address.penerima || !address.detail || !address.desa || !address.kota || !address.biteship_area_id) {
      Alert.alert("Perhatian", "Mohon lengkapi form dan pilih area pengiriman dari pencarian!");
      return;
    }
    
    setSaving(true);
    try {
      const payload = {
        label: address.label,
        nama_penerima: address.penerima,
        telepon: address.telepon,
        alamat_lengkap: address.detail,
        rt: address.rt,
        rw: address.rw,
        desa: address.desa,
        kecamatan: address.kecamatan,
        kota: address.kota,
        kode_pos: address.kodepos,
        biteship_area_id: address.biteship_area_id, // Kirim ke backend
        latitude: address.latitude,
        longitude: address.longitude,
        is_utama: 1 
      };

      await api.post("/addresses", payload);
      
      Alert.alert("Sukses", "Data alamat berhasil disimpan ke sistem PondasiKita!");
      router.back();
    } catch (error: any) {
      console.log("Error API Simpan Alamat:", error.response?.data || error.message);
      if (error.response?.status === 422) {
        Alert.alert("Gagal", "Data tidak lengkap. Pastikan semua kolom wajib diisi.");
      } else {
        Alert.alert("Gagal", "Terjadi kesalahan pada server. Cek koneksi Anda.");
      }
    } finally {
      setSaving(false);
    }
  };

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        body { padding: 0; margin: 0; }
        #map { height: 100vh; width: 100vw; z-index: 1; }
        .custom-instruction { position: absolute; top: 10px; left: 50%; transform: translateX(-50%); z-index: 1000; background: rgba(255,255,255,0.95); padding: 8px 15px; border-radius: 20px; font-family: sans-serif; font-size: 12px; font-weight: bold; box-shadow: 0 4px 6px rgba(0,0,0,0.1); color: #1e293b; border: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="custom-instruction">📍 Geser Pin untuk pilih lokasi</div>
      <div id="map"></div>
      <script>
        var lat = ${address.latitude};
        var lng = ${address.longitude};
        
        var map = L.map('map').setView([lat, lng], 15);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '© OpenStreetMap'
        }).addTo(map);

        var marker = L.marker([lat, lng], {draggable: true}).addTo(map);

        function sendData(newLat, newLng) {
           window.ReactNativeWebView.postMessage(JSON.stringify({ latitude: newLat, longitude: newLng }));
        }

        marker.on('dragend', function(e) {
          var position = marker.getLatLng();
          sendData(position.lat, position.lng);
        });

        map.on('click', function(e) {
          marker.setLatLng(e.latlng);
          sendData(e.latlng.lat, e.latlng.lng);
        });
      </script>
    </body>
    </html>
  `;

  const handleMapMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.latitude && data.longitude) {
        setAddress({
          ...address,
          latitude: data.latitude.toString(),
          longitude: data.longitude.toString(),
        });
      }
    } catch (error) {
      console.log("Error parsing map data", error);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Alamat Pengiriman</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        
        {/* KARTU TITIK KOORDINAT */}
        {/* ... (Kode Kartu Peta Tidak Diubah, sama persis seperti milikmu) ... */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Titik Koordinat Lokasi</Text>
          <Text style={styles.cardDesc}>Tentukan titik lokasi di peta agar kurir mudah mencari alamat Anda.</Text>
          
          <TouchableOpacity 
            style={[styles.simpleMapBtn, isMapVisible && styles.simpleMapBtnActive]} 
            activeOpacity={0.8}
            onPress={() => setIsMapVisible(!isMapVisible)}
          >
            <Ionicons name={isMapVisible ? "map" : "map-outline"} size={20} color={isMapVisible ? "#ef4444" : "#2563eb"} />
            <Text style={[styles.simpleMapBtnText, isMapVisible && { color: '#ef4444' }]}>
              {isMapVisible ? "Tutup Peta Lokasi" : "Pilih Lokasi via Peta"}
            </Text>
          </TouchableOpacity>

          {isMapVisible && (
            <View style={styles.mapContainer}>
              {Platform.OS === 'web' ? (
                <View style={styles.webFallback}>
                  <Ionicons name="phone-portrait-outline" size={40} color="#cbd5e1" />
                  <Text style={styles.webFallbackText}>Peta interaktif hanya tampil di perangkat Mobile (HP) atau Emulator Android.</Text>
                </View>
              ) : (
                <WebView
                  source={{ html: mapHtml }}
                  style={styles.webview}
                  onMessage={handleMapMessage}
                  scrollEnabled={false}
                />
              )}
            </View>
          )}
        </View>

        {/* KARTU DETAIL ALAMAT MANUAL */}
        <View style={styles.card}>
          <Text style={styles.cardHeader}>Detail Penerima & Alamat</Text>
          
          <InputField label="Label Alamat" placeholder="Contoh: Rumah, Kantor, Proyek" value={address.label} onChange={(txt: string) => setAddress({ ...address, label: txt })} required />
          <InputField label="Nama Penerima" placeholder="Masukkan nama penerima" value={address.penerima} onChange={(txt: string) => setAddress({ ...address, penerima: txt })} required />
          <InputField label="Nomor Telepon / WA" placeholder="Contoh: 081234567890" keyboardType="phone-pad" value={address.telepon} onChange={(txt: string) => setAddress({ ...address, telepon: txt })} required />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Jalan, Gedung, Patokan <Text style={{color: '#ef4444'}}>*</Text></Text>
            <TextInput style={[styles.input, { height: 80, textAlignVertical: "top" }]} placeholder="Contoh: Jl. Diponegoro No. 10, Seberang Masjid" multiline numberOfLines={3} value={address.detail} onChangeText={(txt) => setAddress({ ...address, detail: txt })} />
          </View>

          <View style={styles.row}>
            <InputField label="RT" placeholder="001" keyboardType="number-pad" value={address.rt} onChange={(txt: string) => setAddress({ ...address, rt: txt })} />
            <View style={{ width: 15 }} />
            <InputField label="RW" placeholder="002" keyboardType="number-pad" value={address.rw} onChange={(txt: string) => setAddress({ ...address, rw: txt })} />
          </View>

          {/* --- AREA PENCARIAN BITESHIP --- */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Cari Kecamatan / Kode Pos <Text style={{color: '#ef4444'}}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="Ketik minimal 3 huruf..."
              value={searchQuery}
              onChangeText={handleSearchArea}
            />
            
            {/* DROPDOWN SUGGESTIONS */}
            {showDropdown && (
              <View style={styles.dropdownContainer}>
                {isLoadingArea ? (
                  <ActivityIndicator size="small" color="#2563eb" style={{ padding: 10 }} />
                ) : areaResults.length > 0 ? (
                  areaResults.map((item: any) => (
                    <TouchableOpacity 
                      key={item.id} 
                      style={styles.dropdownItem} 
                      onPress={() => selectArea(item)}
                    >
                      <Text style={styles.dropdownItemTitle}>
                        {item.administrative_division_level_3_name}
                      </Text>
                      <Text style={styles.dropdownItemSub}>
                        {item.administrative_division_level_2_name}, {item.administrative_division_level_1_name} - {item.postal_code}
                      </Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <Text style={styles.dropdownEmpty}>Area tidak ditemukan.</Text>
                )}
              </View>
            )}
          </View>

          {/* Desa kita biarkan input manual karena Biteship kadang tidak cover sampai level desa/kelurahan */}
          <InputField label="Desa / Kelurahan" placeholder="Masukkan desa/kelurahan" value={address.desa} onChange={(txt: string) => setAddress({ ...address, desa: txt })} required />
          
          {/* Kecamatan, Kota, Kodepos otomatis terisi & dibuat read-only agar valid sesuai Biteship */}
          <InputField label="Kecamatan" placeholder="Otomatis terisi" value={address.kecamatan} editable={false} required />
          <View style={styles.row}>
            <InputField label="Kota / Kabupaten" placeholder="Otomatis terisi" value={address.kota} editable={false} required />
            <View style={{ width: 15 }} />
            <InputField label="Kode Pos" placeholder="Otomatis terisi" value={address.kodepos} editable={false} />
          </View>

        </View>

        <TouchableOpacity 
          style={[styles.saveBtn, saving && { backgroundColor: '#94a3b8' }]} 
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.saveBtnText}>Simpan ke Database</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f1f5f9" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: "#fff", paddingHorizontal: 15, height: 60, borderBottomWidth: 1, borderColor: "#e2e8f0", elevation: 2 },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 16, fontWeight: "bold", color: "#1e293b" },
  
  content: { padding: 15, paddingBottom: 40 },
  
  card: { backgroundColor: "#ffffff", borderRadius: 12, padding: 16, marginBottom: 15, borderWidth: 1, borderColor: "#e2e8f0" },
  cardHeader: { fontSize: 15, fontWeight: "bold", color: "#1e293b", marginBottom: 6 },
  cardDesc: { fontSize: 12, color: "#64748b", marginBottom: 15, lineHeight: 18 },
  
  simpleMapBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", backgroundColor: "#eff6ff", paddingVertical: 12, borderRadius: 8, borderWidth: 1, borderColor: "#bfdbfe" },
  simpleMapBtnActive: { backgroundColor: "#fef2f2", borderColor: "#fecaca" },
  simpleMapBtnText: { fontSize: 14, fontWeight: "bold", color: "#2563eb", marginLeft: 8 },
  
  mapContainer: { height: 250, borderRadius: 10, marginTop: 15, overflow: "hidden", borderWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#f8fafc" },
  webview: { flex: 1 },
  
  webFallback: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  webFallbackText: { fontSize: 12, color: "#94a3b8", textAlign: "center", marginTop: 10, lineHeight: 18 },

  row: { flexDirection: "row", justifyContent: "space-between" },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: "600", color: "#475569", marginBottom: 6 },
  input: { backgroundColor: "#f8fafc", borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: "#1e293b" },
  
  // --- STYLE BARU UNTUK DROPDOWN BITESHIP ---
  dropdownContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 200,
    overflow: 'hidden',
    elevation: 3, // Shadow untuk Android
    shadowColor: '#000', // Shadow untuk iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  dropdownItemTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  dropdownItemSub: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  dropdownEmpty: {
    padding: 12,
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
  },
  // ------------------------------------------

  saveBtn: { backgroundColor: "#2563eb", paddingVertical: 14, borderRadius: 10, alignItems: "center", marginTop: 10, elevation: 2 },
  saveBtnText: { color: "#ffffff", fontWeight: "bold", fontSize: 15 }
});