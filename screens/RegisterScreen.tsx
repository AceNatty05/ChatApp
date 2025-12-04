import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth, createUserWithEmailAndPassword } from "../firebase";
import { updateProfile } from "firebase/auth"; // Import fungsi update profil

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    // 1. Validasi Input
    if (!name || !email || !password || !confirmPassword) {
      return Alert.alert("Error", "Semua kolom harus diisi!");
    }
    if (password !== confirmPassword) {
      return Alert.alert("Error", "Password dan Konfirmasi Password tidak sama!");
    }

    setLoading(true);
    try {
      // 2. Buat Akun di Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 3. Simpan "Nama" ke Profil Pengguna (Display Name)
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: name
        });
      }

      Alert.alert("Sukses", "Akun berhasil dibuat!");
      // Tidak perlu navigasi manual, App.tsx akan otomatis mendeteksi user login
    } catch (error: any) {
      Alert.alert("Gagal Daftar", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Daftar Akun Baru</Text>

      <TextInput
        style={styles.input}
        placeholder="Nama Lengkap"
        value={name}
        onChangeText={setName}
      />

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <TextInput
        style={styles.input}
        placeholder="Konfirmasi Password"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <>
          <Button title="Daftar Sekarang" onPress={handleRegister} />
          
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20 }}>
            <Text style={styles.linkText}>Sudah punya akun? Login di sini</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: '#f9f9f9' },
  title: { fontSize: 24, textAlign: "center", marginBottom: 20, fontWeight: "bold" },
  input: { borderWidth: 1, padding: 12, borderRadius: 8, marginBottom: 15, borderColor: "#ccc", backgroundColor: 'white' },
  linkText: { color: 'blue', textAlign: 'center' }
});