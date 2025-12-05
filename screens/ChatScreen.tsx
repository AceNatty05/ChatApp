import React, { useEffect, useState } from "react";
import { 
  View, Text, TextInput, Button, FlatList, StyleSheet, 
  Alert, TouchableOpacity, Image, ActivityIndicator 
} from "react-native";
import { 
  auth, 
  messagesCollection, 
  addDoc, 
  serverTimestamp, 
  query, 
  orderBy, 
  onSnapshot, 
  signOut 
} from "../firebase";
import { launchImageLibrary } from 'react-native-image-picker';

type MessageType = {
  id: string;
  text: string;
  user: string;
  imageBase64?: string; // Field baru untuk menyimpan kode gambar
  createdAt: any;
};

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [sending, setSending] = useState(false); // Indikator loading saat kirim
  
  const currentUser = auth.currentUser?.displayName || auth.currentUser?.email || "User";

  const handleLogout = () => {
    signOut(auth).catch(err => Alert.alert("Error", err.message));
  };

  useEffect(() => {
    const q = query(messagesCollection, orderBy("createdAt", "asc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const list: MessageType[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as MessageType);
      });
      setMessages(list);
    });
    return () => unsub();
  }, []);

  // FUNGSI PILIH & KIRIM GAMBAR
  const sendImage = async () => {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      quality: 0.5, // Kualitas rendah agar string tidak kepanjangan
      maxWidth: 500, // Kecilkan ukuran gambar
      maxHeight: 500,
      includeBase64: true, // PENTING: Minta string Base64 langsung
    });

    if (result.didCancel) return;
    if (result.errorMessage) return Alert.alert("Error", result.errorMessage);

    if (result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      
      // Cek apakah file terlalu besar (Firestore max 1MB per dokumen)
      if (asset.fileSize && asset.fileSize > 1000000) {
        return Alert.alert("Gagal", "Ukuran gambar terlalu besar untuk mode offline!");
      }

      const base64String = `data:${asset.type};base64,${asset.base64}`;
      
      setSending(true);
      try {
        await addDoc(messagesCollection, {
          text: "Mengirim gambar...", // Teks placeholder
          user: currentUser,
          imageBase64: base64String, // Gambar disimpan sebagai teks di sini
          createdAt: serverTimestamp()
        });
      } catch (error: any) {
        Alert.alert("Gagal Kirim", error.message);
      } finally {
        setSending(false);
      }
    }
  };

  // FUNGSI KIRIM TEKS BIASA
  const sendText = async () => {
    if (!message.trim()) return;
    try {
      await addDoc(messagesCollection, {
        text: message,
        user: currentUser,
        createdAt: serverTimestamp()
      });
      setMessage("");
    } catch (error: any) {
      Alert.alert("Gagal", error.message);
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMyMsg = item.user === currentUser;
    return (
      <View style={[styles.msgBox, isMyMsg ? styles.myMsg : styles.otherMsg]}>
        <Text style={styles.sender}>{item.user}</Text>
        
        {/* LOGIKA TAMPILAN: Jika ada gambar, tampilkan gambar. Jika tidak, teks */}
        {item.imageBase64 ? (
          <Image 
            source={{ uri: item.imageBase64 }} 
            style={{ width: 200, height: 200, borderRadius: 10, resizeMode: 'cover' }} 
          />
        ) : (
          <Text style={styles.msgText}>{item.text}</Text>
        )}
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#e5ddd5" }}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Halo, {currentUser}</Text>
        <Button title="Logout" color="#d9534f" onPress={handleLogout} />
      </View>

      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 10, paddingBottom: 20 }}
      />

      <View style={styles.inputRow}>
        {/* Tombol Kamera/Gambar */}
        <TouchableOpacity onPress={sendImage} style={styles.imgBtn}>
            <Text style={{fontSize: 20}}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Ketik pesan..."
          value={message}
          onChangeText={setMessage}
        />
        
        {sending ? (
           <ActivityIndicator size="small" color="blue" />
        ) : (
           <Button title="Kirim" onPress={sendText} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#ddd' },
  headerTitle: { fontSize: 16, fontWeight: 'bold', color: '#075e54', maxWidth: '70%' },
  msgBox: { padding: 10, marginVertical: 5, borderRadius: 8, maxWidth: "80%" },
  myMsg: { backgroundColor: "#dcf8c6", alignSelf: "flex-end" },
  otherMsg: { backgroundColor: "white", alignSelf: "flex-start" },
  sender: { fontWeight: "bold", fontSize: 10, marginBottom: 4, color: '#555' },
  msgText: { fontSize: 16 },
  inputRow: { flexDirection: "row", padding: 10, backgroundColor: 'white', alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: "#ccc", borderRadius: 20, paddingHorizontal: 15, marginRight: 10, height: 40 },
  imgBtn: { marginRight: 10, padding: 5 }
});