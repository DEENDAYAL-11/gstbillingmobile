import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";

export default function ProfileScreen({ navigation }) {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState({
    companyName: "GST BillBook Pvt Ltd",
    ownerName: "Bheemraj Kumawat",
    mobile: "9876543210",
    gstNo: "27ABCDE1234F1Z5",
    address: "Jaipur, Rajasthan, India",
  });

  const handleChange = (key, value) => {
    setProfile({ ...profile, [key]: value });
  };

  const handleSave = () => {
    setIsEditing(false);
    Alert.alert("Saved", "Profile updated successfully!");
  };

  const handleLogout = () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      { text: "Logout", onPress: () => navigation.replace("Login") },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Profile</Text>

      {Object.keys(profile).map((key) => (
        <View key={key} style={styles.field}>
          <Text style={styles.label}>{key.replace(/([A-Z])/g, " $1")}</Text>
          {isEditing ? (
            <TextInput
              style={styles.input}
              value={profile[key]}
              onChangeText={(val) => handleChange(key, val)}
            />
          ) : (
            <Text style={styles.value}>{profile[key]}</Text>
          )}
        </View>
      ))}

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: isEditing ? "#16a34a" : "#2563eb" }]}
        onPress={isEditing ? handleSave : () => setIsEditing(true)}
      >
        <Text style={styles.btnText}>{isEditing ? "Save" : "Edit"}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.btn, { backgroundColor: "#dc2626" }]} onPress={handleLogout}>
        <Text style={styles.btnText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0a0a0a", padding: 16 },
  header: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 20, textAlign: "center" },
  field: { marginBottom: 14 },
  label: { color: "#9ca3af", fontSize: 14, marginBottom: 4 },
  value: { color: "#f9fafb", fontSize: 16, fontWeight: "500" },
  input: {
    backgroundColor: "#111827",
    color: "white",
    borderWidth: 1,
    borderColor: "#374151",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  btn: { marginTop: 16, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  btnText: { color: "white", fontWeight: "700", fontSize: 16 },
});
