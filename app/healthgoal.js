// app/healthgoals.jsx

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

const HealthGoals = () => {
  const router = useRouter();

  const [goal, setGoal] = useState("Weight Loss");

  const GoalBtn = ({ title }) => (
    <TouchableOpacity
      onPress={() => setGoal(title)}
      style={[
        styles.goalBtn,
        goal === title && styles.activeGoalBtn,
      ]}
    >
      <Text
        style={[
          styles.goalText,
          goal === title && styles.activeGoalText,
        ]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  const SelectBox = ({ value, icon }) => (
    <TouchableOpacity style={styles.inputBox}>
      <Text style={styles.inputText}>{value}</Text>
      {icon ? (
        <Ionicons name={icon} size={18} color="#59B96A" />
      ) : (
        <Ionicons name="chevron-down" size={18} color="#999" />
      )}
    </TouchableOpacity>
  );

  const SmallBox = ({ value, rightText }) => (
    <View style={styles.smallBox}>
      <Text style={styles.smallText}>{value}</Text>
      {rightText && <Text style={styles.editText}>{rightText}</Text>}
    </View>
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

          <Text style={styles.headerTitle}>Health Goals</Text>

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
              <View style={styles.activeLine} />
              <View style={styles.activeLine} />
            </View>

            <Text style={styles.stepText}>
              Step 5 of 5: Health Goals
            </Text>
          </View>

          {/* Primary Goal */}
          <Text style={styles.label}>Primary Goal</Text>

          <View style={styles.goalRow}>
            <GoalBtn title="Weight Loss" />
            <GoalBtn title="Muscle Gain" />
          </View>

          <View style={styles.goalRow}>
            <GoalBtn title="Maintenance" />
            <GoalBtn title="Overall Health" />
          </View>

          {/* Weight Section */}
          <View style={styles.doubleRow}>
            <View style={styles.half}>
              <Text style={styles.label}>Current Weight</Text>
              <SmallBox value="72 kg" rightText="Edit" />
            </View>

            <View style={styles.half}>
              <Text style={styles.label}>Target Weight</Text>
              <SmallBox value="65 kg" />
            </View>
          </View>

          {/* Desired Pace */}
          <Text style={styles.label}>Desired Pace</Text>
          <SelectBox value="Steady (0.5 kg / week)" />

          {/* Focus Areas */}
          <Text style={styles.label}>Specific Focus Areas</Text>
          <View style={styles.tagBox}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Better Sleep</Text>
              <Ionicons name="close" size={14} />
            </View>

            <View style={styles.tag}>
              <Text style={styles.tagText}>More Energy</Text>
              <Ionicons name="close" size={14} />
            </View>

            <TouchableOpacity style={styles.addBtn}>
              <Ionicons name="add" size={18} />
            </TouchableOpacity>
          </View>

          {/* Water Intake */}
          <Text style={styles.label}>Daily Water Target</Text>
          <SelectBox value="2.5 Liters" icon="water-outline" />

          {/* Button */}
          <TouchableOpacity style={styles.saveBtn}>
            <Text style={styles.saveText}>Complete Profile</Text>
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color="#fff"
              style={{ marginLeft: 6 }}
            />
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default HealthGoals;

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

  goalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  goalBtn: {
    width: "48%",
    height: 46,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  activeGoalBtn: {
    backgroundColor: "#59B96A",
    borderColor: "#59B96A",
  },

  goalText: {
    fontSize: 14,
    color: "#333",
  },

  activeGoalText: {
    color: "#fff",
  },

  doubleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  half: {
    width: "48%",
  },

  smallBox: {
    height: 50,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ECECEC",
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  smallText: {
    fontSize: 14,
    color: "#111",
  },

  editText: {
    fontSize: 12,
    color: "#999",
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
  },

  tagBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ECECEC",
    padding: 10,
  },

  tag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F1F1",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    marginRight: 6,
    marginBottom: 6,
  },

  tagText: {
    marginRight: 6,
    fontSize: 12,
  },

  addBtn: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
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