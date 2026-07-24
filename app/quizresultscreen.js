import { Feather, FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useRouter } from 'expo-router';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function QuizResultScreen() {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const handleContinue = () => {
    router.push('/coursemodule');
  };

  const handleRetake = () => {
    router.push('/quizscreen');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Quiz Results</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="share-outline" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.resultHeader}>
          <Text style={styles.moduleText}>
            MODULE 1 • INTRODUCTION TO MATERNAL NUTRITION
          </Text>

          <View style={styles.trophyCircle}>
            <FontAwesome5 name="trophy" size={34} color="#FFC928" />
          </View>

          <View style={styles.badge}>
            <Ionicons
              name="checkmark-circle"
              size={14}
              color="#fff"
              style={{ marginRight: 5 }}
            />
            <Text style={styles.badgeText}>ASSESSMENT PASSED</Text>
          </View>

          <Text style={styles.title}>Excellent Work!</Text>

          <Text style={styles.subtitle}>
            You've successfully completed the Module 1 Assessment. Great
            progress on your nutrition journey!
          </Text>
        </View>
        <View style={styles.scoreCard}>
          <View style={styles.progressCircle}>
            <Text style={styles.percent}>80%</Text>
            <Text style={styles.score}>Score</Text>
          </View>

          <View style={styles.scoreContent}>
            <Text style={styles.assessmentTitle}>
              Module Assessment
            </Text>

            <View style={styles.passBadge}>
              <Ionicons
                name="checkmark-circle"
                color="#18B66A"
                size={14}
              />
              <Text style={styles.passText}>
                Passed • 70% Required
              </Text>
            </View>

            <Text style={styles.result}>
              8 out of 10 correct • 16/20 pts
            </Text>
          </View>
        </View>

        <View style={styles.grid}>
          {[
            {
              icon: "checkmark-circle",
              color: "#23C16B",
              value: "8",
              label: "Correct Answers",
            },
            {
              icon: "close-circle",
              color: "#FF5D5D",
              value: "2",
              label: "Wrong Answers",
            },
            {
              icon: "time",
              color: "#F4A000",
              value: "9:12",
              label: "Time Taken",
            },
            {
              icon: "star-outline",
              color: "#1CBF73",
              value: "16",
              label: "Points Earned",
            },
          ].map((item, index) => (
            <View key={index} style={styles.statCard}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: `${item.color}20` },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={item.color}
                />
              </View>

              <Text
                style={[
                  styles.statValue,
                  { color: item.color },
                ]}
              >
                {item.value}
              </Text>

              <Text style={styles.statLabel}>
                {item.label}
              </Text>
            </View>
          ))}
        </View>
        <TouchableOpacity style={styles.continueBtn} onPress={handleContinue}>
          <Ionicons
            name="play-circle-outline"
            size={18}
            color="#1B9E67"
          />
          <Text style={styles.continueText}>
            Continue to Next Module
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.retakeBtn} onPress={handleRetake}>
          <Feather
            name="rotate-ccw"
            size={18}
            color="#333"
          />
          <Text style={styles.retakeText}>
            Retake Quiz
          </Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F7",
  },

  // Header Styles - Consistent with other screens
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50, // Fixed consistent top spacing
    paddingBottom: 12,
    backgroundColor: "#14834E",
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#fff",
    flex: 1,
    marginLeft: 12,
  },
  headerRight: {
    flexDirection: "row",
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  scrollContent: {
    paddingBottom: 20,
  },

  resultHeader: {
    backgroundColor: "#14834E",
    alignItems: "center",
    paddingHorizontal: 25,
    paddingTop: 20,
    paddingBottom: 45,
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 16,
    shadowColor: "#14834E",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  moduleText: {
    color: "#A9D8BD",
    fontSize: 11,
    letterSpacing: 1,
    marginBottom: 22,
    fontWeight: "600",
    textAlign: "center",
  },

  trophyCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#2A8F61",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#4AA877",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },

  badge: {
    flexDirection: "row",
    backgroundColor: "#4D9F73",
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 20,
    alignItems: "center",
  },

  badgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },

  title: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "700",
    marginTop: 18,
  },

  subtitle: {
    color: "#D7EEE2",
    textAlign: "center",
    fontSize: 14,
    marginTop: 12,
    lineHeight: 21,
    paddingHorizontal: 10,
  },

  scoreCard: {
    marginHorizontal: 15,
    marginTop: -28,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },

  progressCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 5,
    borderColor: "#20B46B",
    justifyContent: "center",
    alignItems: "center",
  },

  percent: {
    fontSize: 24,
    fontWeight: "700",
    color: "#20B46B",
  },

  score: {
    color: "#666",
    fontSize: 12,
  },

  scoreContent: {
    flex: 1,
    marginLeft: 16,
  },

  assessmentTitle: {
    fontWeight: "700",
    fontSize: 18,
    color: "#23352F",
  },

  passBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF8F1",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 8,
  },

  passText: {
    color: "#18B66A",
    fontWeight: "600",
    fontSize: 12,
    marginLeft: 5,
  },

  result: {
    color: "#666",
    marginTop: 10,
    fontSize: 13,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginHorizontal: 15,
    marginTop: 18,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },

  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },

  statValue: {
    fontSize: 30,
    fontWeight: "700",
    marginTop: 10,
  },

  statLabel: {
    color: "#8B8B8B",
    marginTop: 5,
    fontSize: 12,
    fontWeight: "500",
  },

  // Buttons
  continueBtn: {
    backgroundColor: "#DDF5E8",
    marginHorizontal: 15,
    borderRadius: 15,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    marginTop: 10,
    shadowColor: "#DDF5E8",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },

  continueText: {
    color: "#14995F",
    fontWeight: "700",
    fontSize: 16,
    marginLeft: 8,
  },

  retakeBtn: {
    backgroundColor: "#fff",
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 15,
    height: 54,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#E5E5E5",
    marginBottom: 5,
  },

  retakeText: {
    marginLeft: 8,
    fontWeight: "600",
    fontSize: 16,
    color: "#333",
  },
});