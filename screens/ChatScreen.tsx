import React, { useEffect, useState } from "react";
import { View, Text, TextInput, Button, FlatList, StyleSheet, Alert } from "react-native";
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

type MessageType = {
  id: string;
  text: string;
  user: string;
  createdAt: any;
};

export default function ChatScreen() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<MessageType[]>([]);
  
  // --- BAGIAN PENTING DI SINI ---
  // Kita coba ambil displayName (Nama), jika kosong baru pakai email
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

  const sendMessage = async () => {
    if (!message.trim()) return;
    try {
      await addDoc(messagesCollection, {
        text: message,
        user: currentUser, // <--- Ini sekarang akan mengirim Nama, bukan Email
        createdAt: serverTimestamp()
      });
      setMessage("");
    } catch (error: any) {
      Alert.alert("Gagal Kirim", error.message);
    }
  };

  const renderItem = ({ item }: { item: MessageType }) => {
    const isMyMsg = item.user === currentUser;
    return (
      <View style={[styles.msgBox, isMyMsg ? styles.myMsg : styles.otherMsg]}>
        {/* Tampilkan Nama User di atas bubble chat */}
        <Text style={styles.sender}>{item.user}</Text>
        <Text style={styles.msgText}>{item.text}</Text>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#e5ddd5" }}>
      <View style={styles.header}>
        {/* Tampilkan sapaan nama user di header */}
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
        <TextInput
          style={styles.input}
          placeholder={`Kirim pesan sebagai ${currentUser}...`}
          value={message}
          onChangeText={setMessage}
        />
        <Button title="Kirim" onPress={sendMessage} />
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
});