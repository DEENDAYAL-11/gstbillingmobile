import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function LoginScreen({ navigation, onLogin }) {
  const [gstOrMobile, setGstOrMobile] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!gstOrMobile.trim()) return alert("Enter GST number or mobile number");
    if (!password.trim()) return alert("Enter password");
    onLogin(); // call parent onLogin
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTxt}>Welcome  to  GSTBilling</Text>
        <Text style={{ color: "#9ca3af", marginTop: 4 }}>Login your GSTBill Book</Text>
      </View>

      <View style={{ marginTop: 40, paddingHorizontal: 16 }}>
        <TextInput
          placeholder="GST Number or Mobile"
          placeholderTextColor="#6b7280"
          style={styles.input}
          value={gstOrMobile}
          onChangeText={setGstOrMobile}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor="#6b7280"
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={[styles.btn, { backgroundColor: "#2563eb" }]} onPress={handleLogin}>
          <Text style={styles.btnText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={{ color: "#60a5fa", marginTop: 16, textAlign: "center" }}>
            Don’t have an account? Register
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a0a" },
  header: { padding: 16, backgroundColor: "#111827", borderBottomWidth: 1, borderBottomColor: "#1f2937", marginTop: 40 },
  headerTxt: { color: "white", fontSize: 20, fontWeight: "700" },
  input: { backgroundColor: "#111827", color: "white", borderWidth: 1, borderColor: "#374151", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 12, marginBottom: 14 },
  btn: { marginTop: 10, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "white", fontWeight: "700", fontSize: 16 },
});
