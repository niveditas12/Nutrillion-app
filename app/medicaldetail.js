// app/medicaldetails.jsx

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const MedicalDetails = () => {
  const router = useRouter();

  const [bloodType, setBloodType] = useState("O Positive (O+)");
  const [allergy, setAllergy] = useState("");
  const [conditions, setConditions] = useState("");
  const [medications, setMedications] = useState("");
  const [surgery, setSurgery] = useState("Appendectomy (2015)");

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.fixedHeader}>
       <TouchableOpacity 
         style={styles.backBtn} 
         onPress={() => router.back()}  // Add this
       >
         <Ionicons name="chevron-back" size={20} color="#111" />
       </TouchableOpacity>

          <Text style={styles.headerTitle}>Medical Details</Text>

          <View style={{ width: 34 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Progress */}
          <View style={styles.progressWrap}>
            <View style={styles.progressRow}>
              <View style={styles.activeLine} />
              <View style={styles.activeLine} />
              <View style={styles.grayLine} />
              <View style={styles.grayLine} />
              <View style={styles.grayLine} />
            </View>

            <Text style={styles.stepText}>
              Step 2 of 5: Medical Details
            </Text>
          </View>

          {/* Blood Type */}
          <Text style={styles.label}>Blood Type</Text>
          <TouchableOpacity style={styles.inputBox}>
            <Text style={styles.inputText}>{bloodType}</Text>
            <Ionicons name="chevron-down" size={18} color="#999" />
          </TouchableOpacity>

          {/* Known Allergies */}
          <Text style={styles.label}>Known Allergies</Text>
          <TextInput
            style={styles.input}
            placeholder="Type to add allergy..."
            placeholderTextColor="#B5B5B5"
            value={allergy}
            onChangeText={setAllergy}
          />

          <View style={styles.tagRow}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Dairy</Text>
              <Ionicons name="close" size={14} color="#666" />
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>Gluten</Text>
              <Ionicons name="close" size={14} color="#666" />
            </View>
          </View>

          {/* Chronic Conditions */}
          <Text style={styles.label}>Chronic Conditions</Text>
          <TouchableOpacity style={styles.inputBox}>
            <Text style={styles.placeholderText}>Select conditions</Text>
            <Ionicons name="chevron-down" size={18} color="#999" />
          </TouchableOpacity>

          {/* Current Medications */}
          <Text style={styles.label}>Current Medications</Text>
          <TextInput
            style={styles.bigInput}
            multiline
            placeholder="List any medications you are currently taking..."
            placeholderTextColor="#B5B5B5"
            value={medications}
            onChangeText={setMedications}
          />

          {/* Surgery */}
          <Text style={styles.label}>
            Past Surgeries or Major Illnesses
          </Text>
          <TextInput
            style={styles.bigInput}
            multiline
            value={surgery}
            onChangeText={setSurgery}
          />

          {/* Button */}
     <TouchableOpacity
  style={styles.saveBtn}
  onPress={() => router.push("/lifestyle")}
>
  <Text style={styles.saveText}>Save & Next</Text>
  <Ionicons
    name="arrow-forward"
    size={16}
    color="#fff"
    style={{ marginLeft: 6 }}
  />
</TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default MedicalDetails;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F7F7",
    paddingVertical: height * 0.03,
  },

  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    height: 82,
    paddingTop: 40,
    paddingHorizontal: HORIZONTAL_PADDING,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F7F7F7",
  },

  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 26,
        fontWeight: "700",
    color: "#111",
  },

  scrollContent: {
    paddingTop: 95,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 30,
  },

  progressWrap: {
    backgroundColor: "#F1F1F1",
    borderRadius: 18,
    padding: 16,
    marginBottom: 18,
  },

  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  activeLine: {
    width: "18%",
    height: 4,
    borderRadius: 10,
    backgroundColor: "#59B96A",
  },

  grayLine: {
    width: "18%",
    height: 4,
    borderRadius: 10,
    backgroundColor: "#DDDDDD",
  },

  stepText: {
    fontSize: 11,
    color: "#999",
    textAlign: "center",
    marginTop: 10,
  },

  label: {
    fontSize: 14,
    color: "#9A9A9A",
    marginBottom: 7,
    marginTop: 12,
    fontWeight: "500",
  },

  input: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    paddingHorizontal: 14,
    fontSize: 15,
    color: "#111",
  },

  inputBox: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  inputText: {
    fontSize: 14,
    color: "#111",
  },

  placeholderText: {
    fontSize: 14,
    color: "#B5B5B5",
  },

  tagRow: {
    flexDirection: "row",
    marginTop: 10,
    marginBottom: 4,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F1F1",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
  },

  tagText: {
    fontSize: 12,
    color: "#333",
    marginRight: 4,
  },

  bigInput: {
    minHeight: 84,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    paddingHorizontal: 14,
    paddingTop: 14,
    fontSize: 14,
    color: "#111",
    textAlignVertical: "top",
  },

  saveBtn: {
    marginTop: 30,
    height: 52,
    borderRadius: 12,
    backgroundColor: "#59B96A",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },

  saveText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
});