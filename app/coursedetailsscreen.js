import { useRouter } from "expo-router";
import {
  Dimensions,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";

const { width,height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

export default function CourseDetailsScreen() {
  const router = useRouter();

  const objectives = [
    "Recommended daily calcium and vitamin D requirements across pregnancy.",
    "Common deficiency risks including low birth weight, gestational hypertension, and poor bone health.",
    "Simple dietary sources and when supplementation should be discussed with a clinician.",
  ];

  const handleBack = () => {
    router.back();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Icon name="arrow-left" size={22} color="#1F2937" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.moduleText}>MODULE 3 • LESSON 3 OF 6</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Calcium & Vitamin D Requirements
          </Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Icon name="dots-horizontal" size={22} color="#1F2937" />
        </TouchableOpacity>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* VIDEO - Full Width */}
        <View style={styles.videoCard}>
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1576091160550-2173dba999ef",
            }}
            style={styles.videoImage}
          />

          <View style={styles.playButton}>
            <Icon name="play" size={42} color="#fff" />
          </View>

          <View style={styles.duration}>
            <Text style={styles.durationText}>07:54 watched</Text>
          </View>

          <View style={styles.totalTime}>
            <Text style={styles.durationText}>10:09 total</Text>
          </View>
        </View>

        {/* TITLE */}
        <View style={styles.content}>
          <Text style={styles.lessonTitle}>
            Calcium & Vitamin D Requirements During Pregnancy
          </Text>

          <View style={styles.metaRow}>
            <Text style={styles.meta}>Module 3</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.meta}>11 min watch</Text>
            <Text style={styles.dot}>•</Text>
            <Text style={styles.meta}>Dr. Greg Kuhle</Text>
          </View>

          {/* TAGS */}
          <View style={styles.tags}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Micronutrients</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Pregnancy</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Video</Text>
            </View>
            <View style={styles.tag}>
              <Text style={styles.tagText}>Class</Text>
            </View>
          </View>

          {/* ABOUT */}
          <Text style={styles.sectionTitle}>About this lesson</Text>

          <Text style={styles.paragraph}>
            In this guided video lesson, Dr. Greg Kuhle explains why
            calcium and Vitamin D are essential during pregnancy, how
            deficiency affects nutritional and fetal health, and the
            practical food and supplementation strategies learners
            should understand before moving to the module quiz.
          </Text>

          {/* OBJECTIVES */}
          <Text style={styles.sectionTitle}>What you will learn</Text>

          {objectives.map((item, index) => (
            <View key={index} style={styles.objective}>
              <View style={styles.checkCircle}>
                <Icon name="check" size={14} color="#16A34A" />
              </View>
              <Text style={styles.objectiveText}>{item}</Text>
            </View>
          ))}

          {/* MATERIAL */}
          <Text style={styles.sectionTitle}>Lesson materials</Text>

          <View style={styles.materialCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.materialTitle}>Session notes</Text>
              <Text style={styles.materialDesc}>
                Key notes for quick revision
              </Text>
            </View>
            <Icon name="download" size={22} color="#0F766E" />
          </View>

          <View style={styles.materialCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.materialTitle}>Saved timestamps</Text>
              <Text style={styles.materialDesc}>
                Return to the most important moments later
              </Text>
            </View>
            <Icon name="clock-outline" size={22} color="#0F766E" />
          </View>

          {/* QUIZ */}
          <View style={styles.quizCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.quizTitle}>Module Quiz Available</Text>
              <Text style={styles.quizSub}>
                Test your understanding of the lesson
              </Text>
            </View>

            <TouchableOpacity style={styles.viewBtn}>
              <Text style={styles.viewText}>View</Text>
            </TouchableOpacity>
          </View>

          {/* NEXT LESSON */}
          <Text style={styles.nextLabel}>UP NEXT</Text>

          <TouchableOpacity style={styles.nextCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.nextTitle}>
                Omega-3 Fatty Acids in Pregnancy
              </Text>
              <Text style={styles.nextMeta}>
                Lesson 4 • 14 min watch
              </Text>
            </View>
            <Icon name="chevron-right-circle" size={32} color="#10B981" />
          </TouchableOpacity>

          <View style={{ height: 90 }} />
        </View>
      </ScrollView>

      {/* BOTTOM BUTTON */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.completeBtn}>
          <Icon name="check-circle" size={22} color="#fff" />
          <Text style={styles.completeText}>Mark as Complete</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7F8",
        paddingVertical: height * 0.030

  },

  // Fixed Header Styles
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 45,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  moreButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: 12,
  },
  moduleText: {
    fontSize: 10,
    color: "#7B8794",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  headerTitle: {
    marginTop: 4,
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },

  scrollContent: {
    paddingBottom: 20,
  },

  /* ---------- VIDEO - Full Width ---------- */
  videoCard: {
    marginTop: 0,
    borderRadius: 0,
    overflow: "hidden",
    backgroundColor: "#000",
    width: "100%",
  },
  videoImage: {
    width: "100%",
    height: 250,
  },
  playButton: {
    position: "absolute",
    alignSelf: "center",
    top: "38%",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  duration: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  totalTime: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  durationText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  /* ---------- CONTENT ---------- */
  content: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 18,
  },
  lessonTitle: {
    fontSize: 24,
    color: "#1F2937",
    fontWeight: "700",
    lineHeight: 32,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    alignItems: "center",
  },
  meta: {
    color: "#6B7280",
    fontSize: 13,
    fontWeight: "500",
  },
  dot: {
    marginHorizontal: 8,
    color: "#D1D5DB",
    fontSize: 14,
  },

  /* ---------- TAGS ---------- */
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 16,
    marginBottom: 22,
  },
  tag: {
    backgroundColor: "#E7F8EF",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 18,
    marginRight: 10,
    marginBottom: 8,
  },
  tagText: {
    color: "#0F766E",
    fontWeight: "600",
    fontSize: 12,
  },

  /* ---------- SECTION ---------- */
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 12,
    marginTop: 8,
  },
  paragraph: {
    fontSize: 15,
    lineHeight: 24,
    color: "#4B5563",
    marginBottom: 20,
  },

  /* ---------- OBJECTIVES ---------- */
  objective: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    marginTop: 2,
  },
  objectiveText: {
    flex: 1,
    color: "#374151",
    fontSize: 15,
    lineHeight: 22,
  },

  /* ---------- MATERIALS ---------- */
  materialCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  materialTitle: {
    fontWeight: "700",
    fontSize: 16,
    color: "#1F2937",
  },
  materialDesc: {
    marginTop: 4,
    color: "#6B7280",
    fontSize: 13,
  },

  /* ---------- QUIZ ---------- */
  quizCard: {
    marginTop: 20,
    backgroundColor: "#DDF8E8",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  quizTitle: {
    color: "#065F46",
    fontWeight: "700",
    fontSize: 17,
  },
  quizSub: {
    marginTop: 4,
    color: "#047857",
    fontSize: 13,
  },
  viewBtn: {
    backgroundColor: "#10B981",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  viewText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  /* ---------- NEXT ---------- */
  nextLabel: {
    marginTop: 26,
    color: "#9CA3AF",
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1,
  },
  nextCard: {
    marginTop: 10,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  nextTitle: {
    fontWeight: "700",
    fontSize: 17,
    color: "#1F2937",
  },
  nextMeta: {
    marginTop: 4,
    color: "#6B7280",
    fontSize: 13,
  },

  /* ---------- FOOTER ---------- */
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 14,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  completeBtn: {
    backgroundColor: "#0F766E",
    height: 54,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  completeText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 10,
  },
});