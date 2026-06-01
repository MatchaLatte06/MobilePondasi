import api from "@/src/services/api";
import { Ionicons, FontAwesome } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";

export default function ChatRoomScreen() {
  const { toko_id, nama_toko } = useLocalSearchParams();
  const router = useRouter();
  
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false); // Untuk menu attachment
  const flatListRef = useRef<FlatList>(null);

  const fetchMessages = async () => {
    try {
      if (!toko_id) return; 
      
      const res = await api.get(`/m-chat/messages/${toko_id}`);
      if (res.data && res.data.data) {
        setMessages(res.data.data);
      } else if (Array.isArray(res.data)) {
        setMessages(res.data);
      }
    } catch (e: any) {
      console.log("BOCORAN ERROR FETCH LARAVEL:", e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(() => {
      fetchMessages();
    }, 3000);
    return () => clearInterval(interval);
  }, [toko_id]);

  // FUNGSI KIRIM MEDIA (GAMBAR/FILE)
  const sendMedia = async (base64Data: string, type: string, fileName: string) => {
    setShowMenu(false);
    const tempMsg = {
      id: Date.now(),
      content: base64Data, // Tampilkan preview lokal
      sender: 'user',
      type: type,
      fileName: fileName,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      is_read: 0
    };
    setMessages((prev) => [...prev, tempMsg]);

    try {
      await api.post("/m-chat/send", { 
        toko_id, 
        message: base64Data, 
        type: type,
        file_name: fileName
      });
      fetchMessages(); 
    } catch (e: any) {
      Alert.alert("Gagal", "Media gagal dikirim.");
    }
  };

  // AMBIL GAMBAR DARI GALERI
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true, // Laravel butuh base64
    });

    if (!result.canceled && result.assets[0].base64) {
      const mimeType = result.assets[0].uri.endsWith('.png') ? 'image/png' : 'image/jpeg';
      const base64String = `data:${mimeType};base64,${result.assets[0].base64}`;
      sendMedia(base64String, 'image', 'gambar_dikirim.jpg');
    }
  };

  // AMBIL DOKUMEN/FILE
  const pickDocument = async () => {
    let result = await DocumentPicker.getDocumentAsync({
      type: "*/*",
      copyToCacheDirectory: true,
    });

    if (!result.canceled && result.assets[0]) {
      const fileUri = result.assets[0].uri;
      const fileName = result.assets[0].name;
      const mimeType = result.assets[0].mimeType || 'application/pdf';
      
      // Convert file ke Base64
      const base64 = await FileSystem.readAsStringAsync(fileUri, { encoding: 'base64' });
      const base64String = `data:${mimeType};base64,${base64}`;
      sendMedia(base64String, 'file', fileName);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;

    const tempMsg = {
      id: Date.now(),
      content: text,
      sender: 'user',
      type: 'text',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      is_read: 0
    };
    setMessages((prev) => [...prev, tempMsg]);
    setText("");

    try {
      await api.post("/m-chat/send", { toko_id, message: tempMsg.content, type: 'text' });
      fetchMessages(); 
    } catch (e: any) {
      alert("Gagal mengirim pesan, cek koneksi Anda.");
    }
  };

  // KOMPONEN RENDER ISI PESAN
  const renderMessageContent = (item: any, isUser: boolean) => {
    // JIKA TIPE GAMBAR
    if (item.type === 'image') {
      // Cek apakah url dari server butuh tambahan domain
      const imageUrl = item.content.startsWith('http') || item.content.startsWith('data:') 
        ? item.content 
        : `https://pondasikita.com${item.content.startsWith('/') ? '' : '/'}${item.content}`;
      
      return (
        <Image 
          source={{ uri: imageUrl }} 
          style={{ width: 200, height: 200, borderRadius: 10, backgroundColor: '#e2e8f0' }} 
          resizeMode="cover" 
        />
      );
    }

    // JIKA TIPE FILE ATAU AUDIO
    if (item.type === 'file' || item.type === 'audio') {
      return (
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : '#f1f5f9', padding: 10, borderRadius: 8 }}>
          <Ionicons name={item.type === 'audio' ? "mic" : "document-text"} size={24} color={isUser ? '#fff' : '#2563eb'} />
          <Text style={[isUser ? styles.messageTextUser : styles.messageTextToko, { marginLeft: 8, flexShrink: 1 }]} numberOfLines={1}>
            {item.fileName || 'Lampiran'}
          </Text>
        </View>
      );
    }

    // JIKA TIPE TEKS (Default)
    return (
      <Text style={[styles.messageText, isUser ? styles.messageTextUser : styles.messageTextToko]}>
        {item.content}
      </Text>
    );
  };

  const renderMessage = ({ item }: { item: any }) => {
    const isUser = item.sender === "user";
    return (
      <View style={[styles.messageWrapper, isUser ? styles.messageWrapperUser : styles.messageWrapperToko]}>
        <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleToko]}>
          
          {renderMessageContent(item, isUser)}

          <Text style={{fontSize: 9, color: isUser ? '#dbeafe' : '#94a3b8', alignSelf: 'flex-end', marginTop: 4}}>
            {item.time || ''} {isUser && item.is_read === 1 ? '✓✓' : ''}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#1f2937" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.storeName}>{nama_toko || "Mitra Toko"}</Text>
          <Text style={styles.onlineStatus}>Online</Text>
        </View>
      </View>

      <View style={styles.chatArea}>
        {loading ? (
          <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item, index) => index.toString()}
            renderItem={renderMessage}
            contentContainerStyle={styles.chatListContent}
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />
        )}
      </View>

      {/* POPUP MENU ATTACHMENT */}
      {showMenu && (
        <View style={styles.attachmentMenu}>
          <TouchableOpacity style={styles.attachOption} onPress={pickImage}>
            <View style={[styles.attachIconBg, { backgroundColor: '#3b82f6' }]}>
              <Ionicons name="image" size={24} color="#fff" />
            </View>
            <Text style={styles.attachText}>Galeri</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.attachOption} onPress={pickDocument}>
            <View style={[styles.attachIconBg, { backgroundColor: '#8b5cf6' }]}>
              <Ionicons name="document" size={24} color="#fff" />
            </View>
            <Text style={styles.attachText}>Dokumen</Text>
          </TouchableOpacity>
        </View>
      )}

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <View style={styles.inputContainer}>
          <TouchableOpacity style={{ padding: 10 }} onPress={() => setShowMenu(!showMenu)}>
            <Ionicons name={showMenu ? "close" : "add"} size={28} color="#64748b" />
          </TouchableOpacity>

          <TextInput
            style={[styles.textInput, { outlineStyle: "none" } as any]}
            placeholder="Ketik pesan..."
            placeholderTextColor="#9ca3af"
            value={text}
            onChangeText={setText}
            multiline
            onFocus={() => setShowMenu(false)}
          />
          <TouchableOpacity 
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]} 
            onPress={sendMessage}
            disabled={!text.trim()}
          >
            <Ionicons name="send" size={18} color="#fff" style={{ marginLeft: 2 }} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f1f5f9", elevation: 2, zIndex: 10 },
  backButton: { padding: 8 },
  headerInfo: { flex: 1, marginLeft: 10 },
  storeName: { fontSize: 16, fontWeight: "bold", color: "#1f2937" },
  onlineStatus: { fontSize: 11, color: "#10b981", fontWeight: "600", marginTop: 2 },
  chatArea: { flex: 1, backgroundColor: "#f8fafc" },
  chatListContent: { padding: 15, paddingBottom: 20 },
  
  messageWrapper: { marginBottom: 15, flexDirection: "row" },
  messageWrapperUser: { justifyContent: "flex-end" },
  messageWrapperToko: { justifyContent: "flex-start" },
  
  bubble: { maxWidth: "80%", paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20 },
  bubbleUser: { backgroundColor: "#2563eb", borderBottomRightRadius: 4 },
  bubbleToko: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#e2e8f0", borderBottomLeftRadius: 4 },
  
  messageText: { fontSize: 14, lineHeight: 20 },
  messageTextUser: { color: "#fff" },
  messageTextToko: { color: "#334155" },

  inputContainer: { flexDirection: "row", alignItems: "center", paddingHorizontal: 5, paddingVertical: 10, backgroundColor: "#fff", borderTopWidth: 1, borderTopColor: "#f1f5f9" },
  textInput: { flex: 1, backgroundColor: "#f1f5f9", borderRadius: 20, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 10, maxHeight: 100, fontSize: 14, color: "#1e293b" },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: "#2563eb", justifyContent: "center", alignItems: "center", marginLeft: 10, marginRight: 10 },
  sendBtnDisabled: { backgroundColor: "#94a3b8" },

  attachmentMenu: { flexDirection: 'row', backgroundColor: '#fff', padding: 20, borderTopWidth: 1, borderTopColor: '#f1f5f9', justifyContent: 'space-around' },
  attachOption: { alignItems: 'center' },
  attachIconBg: { width: 50, height: 50, borderRadius: 25, justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  attachText: { fontSize: 12, color: '#475569', fontWeight: '500' }
});