import React, { useState } from "react";
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../App";
import { auth, signInWithEmailAndPassword } from "../firebase";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false); // State untuk mata
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert("Error", "Isi email dan password!");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      Alert.alert("Login Gagal", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Aplikasi Chat PBP</Text>
      <Text style={styles.subtitle}>Silakan Login</Text>
      
      {/* Input Email */}
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      {/* Input Password dengan Mata */}
      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.inputPassword}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword} // Jika showPassword false, bintang-bintang
        />
        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeIcon}>
            <Text style={{fontSize: 18}}>{showPassword ? "🙈" : "👁️"}</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : (
        <>
          <Button title="Masuk (Login)" onPress={handleLogin} />
          
          <View style={styles.registerContainer}>
            <Text>Belum punya akun? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
              <Text style={styles.registerLink}>Daftar di sini</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 28, textAlign: "center", fontWeight: "bold", color: '#333' },
  subtitle: { fontSize: 16, textAlign: "center", marginBottom: 30, color: '#666' },
  
  // Style untuk Input Biasa
  input: { 
    borderWidth: 1, 
    padding: 12, 
    borderRadius: 8, 
    marginBottom: 15, 
    borderColor: "#ccc",
    backgroundColor: 'white'
  },

  // Style KHUSUS Password (Container)
  passwordContainer: {
    flexDirection: 'row', // Agar input & mata sejajar
    alignItems: 'center',
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: 'white',
    paddingHorizontal: 10,
  },
  // Input di dalam container password
  inputPassword: {
    flex: 1, // Memenuhi sisa ruang
    paddingVertical: 12,
  },
  eyeIcon: {
    padding: 5,
  },

  registerContainer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  registerLink: { color: 'blue', fontWeight: 'bold' }
});