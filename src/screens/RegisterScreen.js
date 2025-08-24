import React, { useState } from "react";
import { SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState("");
  const [gstOrMobile, setGstOrMobile] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = () => {
    if (!name.trim()) return alert("Enter name");
    if (!gstOrMobile.trim()) return alert("Enter GST number or mobile");
    if (!password.trim()) return alert("Enter password");
    if (password !== confirmPassword) return alert("Passwords do not match");

    alert("Registration successful! Please login.");
    navigation.goBack(); // go back to login
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTxt}>Create Account</Text>
        <Text style={{ color: "#9ca3af", marginTop: 4 }}>Register to start GSTBilling</Text>
      </View>

      <View style={{ marginTop: 40, paddingHorizontal: 16 }}>
        <TextInput
          placeholder="Company Name"
          placeholderTextColor="#6b7280"
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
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
        <TextInput
          placeholder="Confirm Password"
          placeholderTextColor="#6b7280"
          secureTextEntry
          style={styles.input}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />

        <TouchableOpacity style={[styles.btn, { backgroundColor: "#16a34a" }]} onPress={handleRegister}>
          <Text style={styles.btnText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: "#60a5fa", marginTop: 16, textAlign: "center" }}>
            Already have an account? Login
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
