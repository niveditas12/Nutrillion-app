import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";

const EnquirySupportScreen = () => {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Enquiry & Support</Text>
      </View>
      <View style={styles.infoCard}>
        <View style={styles.infoIcon} />
        <View style={{ flex: 1 }}>
          <Text style={styles.infoTitle}>Need immediate help?</Text>
          <Text style={styles.infoText}>
            Our support team is available Mon-Sat from 10 AM to 7 PM.
          </Text>
        </View>
      </View>
      <Text style={styles.label}>Subject</Text>
      <TextInput
        placeholder="Enter subject"
        style={styles.input}
      />
      <Text style={styles.label}>Message</Text>
      <TextInput
        placeholder="Please describe your query in detail so we can assist you better."
        style={[styles.input, styles.textArea]}
        multiline
        numberOfLines={5}
        textAlignVertical="top"
      />

      <Text style={styles.helperText}>
        Please describe your query in detail so we can assist you better.
      </Text>
      <TouchableOpacity style={styles.submitButton}>
        <Text style={styles.submitText}>Submit Enquiry</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default EnquirySupportScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 12,
  },

  infoCard: {
    flexDirection: "row",
    backgroundColor: "#ecfdf5",
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
    gap: 12,
  },

  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#d1fae5",
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#065f46",
    marginBottom: 4,
  },

  infoText: {
    fontSize: 12,
    color: "#047857",
    lineHeight: 16,
  },

  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#111",
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    backgroundColor: "#f9fafb",
    marginBottom: 16,
  },

  textArea: {
    height: 120,
  },

  helperText: {
    fontSize: 11,
    color: "#6b7280",
    marginBottom: 24,
  },

  submitButton: {
    backgroundColor: "#16a34a",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: "auto",
  },

  submitText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});
