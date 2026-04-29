// app/lifestyle.jsx

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const Lifestyle = () => {
  const router = useRouter();

  const [stress, setStress] = useState("Moderate");

  const StressBtn = ({ title }) => (
    <TouchableOpacity
      onPress={() => setStress(title)}
      style={[
        styles.stressBtn,
        stress === title && styles.activeStressBtn,
      ]}
    >
      <Text
        style={[
          styles.stressText,
          stress === title && styles.activeStressText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  const SelectBox = ({ value }) => (
    <TouchableOpacity style={styles.inputBox}>
      <Text style={styles.inputText}>{value}</Text>
      <Ionicons name="chevron-down" size={18} color="#999" />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.fixedHeader}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={20} color="#111" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Lifestyle</Text>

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
              <View style={styles.activeLine} />
              <View style={styles.grayLine} />
              <View style={styles.grayLine} />
            </View>

            <Text style={styles.stepText}>
              Step 3 of 5: Lifestyle
            </Text>
          </View>

          {/* Fields */}
          <Text style={styles.label}>Activity Level</Text>
          <SelectBox value="Moderately Active (3-5 days/week)" />

          <Text style={styles.label}>Sleep Duration (per night)</Text>
          <SelectBox value="6 - 8 hours" />

          <Text style={styles.label}>Stress Level</Text>

          <View style={styles.stressRow}>
            <StressBtn title="Low" />
            <StressBtn title="Moderate" />
            <StressBtn title="High" />
          </View>

          <View style={styles.doubleRow}>
            <View style={styles.half}>
              <Text style={styles.label}>Alcohol Consumption</Text>
              <SelectBox value="Occasional" />
            </View>

            <View style={styles.half}>
              <Text style={styles.label}>Smoking Habit</Text>
              <SelectBox value="Non-smoker" />
            </View>
          </View>

          <Text style={styles.label}>Daily Water Intake</Text>
          <SelectBox value="2 - 3 Liters" />

          {/* Button */}
          <TouchableOpacity
            style={styles.saveBtn}
            onPress={() => router.push("/dietarypreference")}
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

export default Lifestyle;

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
    fontSize: 15,
    color: "#111",
    flex: 1,
    marginRight: 8,
  },

  stressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  stressBtn: {
    width: "31%",
    height: 46,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    justifyContent: "center",
    alignItems: "center",
  },

  activeStressBtn: {
    backgroundColor: "#59B96A",
    borderColor: "#59B96A",
  },

  stressText: {
    fontSize: 13,
    color: "#333",
    fontWeight: "500",
  },

  activeStressText: {
    color: "#fff",
  },

  doubleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  half: {
    width: "48%",
  },

  saveBtn: {
    marginTop: 34,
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