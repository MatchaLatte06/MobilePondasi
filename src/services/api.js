import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const api = axios.create({
  baseURL: "https://pondasikita.com/api", // Jantung API Hostinger
  timeout: 10000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// INTERCEPTOR: Otomatis menempelkan Token di setiap request yang butuh login
api.interceptors.request.use(
  async (config) => {
    try {
      // Ambil token dari memori HP/Browser
      const token = await AsyncStorage.getItem("userToken");
      console.log("Token yang terbaca di API:", token); // Tambahkan ini
      if (token) {
        // Jika token ada, tempelkan sebagai KTP (Authorization Bearer)
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log("Gagal mengambil token", error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;