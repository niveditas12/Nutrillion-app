import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { getAllMyCourses } from "../apis/api";
import BottomNavigator from "../components/BottomNavigator";

const { width, height } = Dimensions.get("window");

const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const tabs = ["All Courses", "In Progress", "Completed", "Not Started"];

// Recommended Card Component
const RecommendedCard = () => {
  const router = useRouter();

  return (
    <View style={styles.recommendedContainer}>

    </View>
  );
};

export default function MyCoursesScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("In Progress");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [stats, setStats] = useState({
    enrolled: 0,
    inProgress: 0,
    completed: 0,
    certificates: 0,
  });
  const flatListRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await getAllMyCourses();
      if (response && response.success) {
        const mappedCourses = response.courses.map((course) => {
          let courseStatus = "not-started";
          let progress = 0;

          if (course.progress_data) {
            progress = course.progress_data.progress_percentage || 0;

            if (progress === 100) {
              courseStatus = "completed";
            } else if (progress > 0) {
              courseStatus = "in-progress";
            } else {
              courseStatus = "not-started";
            }
          }

          const moduleCount = course.progress_data?.total_modules || 0;
          const lectureCount = course.progress_data?.total_lectures || 0;

          let moduleDisplay = "";
          if (course.duration_text) {
            moduleDisplay = course.duration_text;
          } else if (course.duration_weeks) {
            moduleDisplay = `${course.duration_weeks} Weeks`;
          } else if (moduleCount > 0) {
            moduleDisplay = `${moduleCount} Modules`;
          }

          return {
            id: course.id,
            title: course.title,
            instructor: course.instructor_name || "Instructor",
            image: course.image_url || "",
            module: moduleDisplay,
            duration: course.duration_text || "",
            category: course.category || "Nutrition",
            level: course.level || "All Levels",
            isBestseller: course.is_bestseller || false,
            courseStatus: courseStatus,
            progress: progress,
            totalModules: course.progress_data?.total_modules || 0,
            totalLectures: course.progress_data?.total_lectures || 0,
            certificateAvailable: course.certificate_available || false,
            certificateIssued: course.purchase_info?.certificate_issued || false,
            slug: course.slug,
            price: course.price || 0,
            discountedPrice: course.discounted_price || null,
            earlyBirdPrice: course.early_bird_price || null,
          };
        });

        setCourses(mappedCourses);
        if (response.stats) {
          setStats({
            enrolled: response.stats.total_courses || mappedCourses.length,
            inProgress: response.stats.in_progress_courses || 0,
            completed: response.stats.completed_courses || 0,
            certificates: mappedCourses.filter(c => c.certificateIssued).length || 0,
          });
        } else {
          const enrolled = mappedCourses.length;
          const inProgress = mappedCourses.filter(c => c.courseStatus === "in-progress").length;
          const completed = mappedCourses.filter(c => c.courseStatus === "completed").length;

          setStats({
            enrolled: enrolled,
            inProgress: inProgress,
            completed: completed,
            certificates: mappedCourses.filter(c => c.certificateIssued).length || 0,
          });
        }

        setError(null);
      } else {
        setError(response?.message || "Failed to fetch courses");
      }
    } catch (err) {
      console.error("Error fetching courses:", err);
      setError(err.message || "Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/home");
  };

  const handleContinueLearning = (course) => {
    router.push({
      pathname: "/coursemodule",
      params: {
        courseId: course.id,
        courseSlug: course.slug,
        courseTitle: course.title
      }
    });
  };

  const toggleSearch = () => {
    setIsSearching(!isSearching);
    if (!isSearching) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery("");
    }
  };

  const handleSearchClear = () => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  };

  const renderTab = ({ item }) => (
    <TouchableOpacity
      onPress={() => setActiveTab(item)}
      style={[
        styles.tab,
        activeTab === item && styles.activeTab,
      ]}
    >
      <Text
        style={[
          styles.tabText,
          activeTab === item && styles.activeTabText,
        ]}
      >
        {item}
      </Text>
    </TouchableOpacity>
  );

  const getFilteredCourses = () => {
    let filtered = [...courses];
    if (activeTab === "In Progress") {
      filtered = filtered.filter(course => course.courseStatus === "in-progress");
    } else if (activeTab === "Completed") {
      filtered = filtered.filter(course => course.courseStatus === "completed");
    } else if (activeTab === "Not Started") {
      filtered = filtered.filter(course => course.courseStatus === "not-started");
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(query) ||
        course.instructor.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query)
      );
    }

    return filtered;
  };

  const filteredCourses = getFilteredCourses();

  const renderCourseCard = ({ item }) => {
    const getStatusText = (status) => {
      switch (status) {
        case 'completed': return 'Completed';
        case 'in-progress': return 'In Progress';
        default: return 'Not Started';
      }
    };

    const getStatusColor = (status) => {
      switch (status) {
        case 'completed': return '#10B981';
        case 'in-progress': return '#F59E0B';
        default: return '#9CA3AF';
      }
    };

    return (
      <View style={styles.card}>
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: item.image }}
            style={styles.image}
          />

          {(item.courseStatus === "in-progress" || item.courseStatus === "completed") && (
            <View style={[styles.leftBadge, { backgroundColor: item.courseStatus === "in-progress" ? "#F59E0B" : "#10B981" }]}>
              <Text style={styles.badgeText}>
                {item.courseStatus === "in-progress" ? "In Progress" : "Completed"}
              </Text>
            </View>
          )}
          {item.isBestseller && (
            <View style={styles.rightBadge}>
              <Text style={styles.badgeText}>Bestseller</Text>
            </View>
          )}

          {item.courseStatus === "in-progress" && (
            <TouchableOpacity style={styles.playButton}>
              <Ionicons name="play-outline" size={24} color="#1DBB93" />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.cardContent}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.author}>{item.instructor}</Text>
          <View style={styles.progressRow}>
            <Text style={styles.progressLabel}>Progress</Text>
            <Text style={styles.progressValue}>{item.progress}%</Text>
          </View>

          <View style={styles.progressBarBg}>
            <View
              style={[
                styles.progressBarFill,
                { width: `${item.progress}%` },
              ]}
            />
          </View>
          <View style={styles.bottomRow}>
            <View style={styles.metaInfo}>
              <View style={styles.metaItem}>
                <Ionicons name="book-outline" size={14} color="#999" />
                <Text style={styles.meta}>{item.totalModules} Modules</Text>
              </View>
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color="#999" />
                <Text style={styles.meta}>{item.duration || 'Self-paced'}</Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={() => handleContinueLearning(item)}
            >
              <Text style={styles.continueButtonText}>
                {item.courseStatus === 'completed' ? 'Review' :
                  item.courseStatus === 'in-progress' ? 'Continue' : 'Start'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1ea76b" />
          <Text style={styles.loadingText}>Loading your courses...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>Failed to load courses</Text>
          <Text style={styles.errorSubText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCourses}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#1F2937" />
          </TouchableOpacity>

          {isSearching ? (
            <View style={styles.searchContainer}>
              <TextInput
                ref={searchInputRef}
                style={styles.searchInput}
                placeholder="Search courses..."
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={handleSearchClear} style={styles.clearButton}>
                  <Ionicons name="close-circle" size={20} color="#999" />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <Text style={styles.headerTitle}>My Courses</Text>
          )}

          <TouchableOpacity onPress={toggleSearch} style={styles.searchButton}>
            <Ionicons
              name={isSearching ? "close-outline" : "search"}
              size={22}
              color="#1F2937"
            />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <View style={[styles.statIconContainer, { backgroundColor: "#e6f7ee" }]}>
                <Ionicons name="book-outline" size={20} color="#1ea76b" />
              </View>
              <Text style={styles.statNumber}>{stats.enrolled}</Text>
              <Text style={styles.statLabel}>Enrolled</Text>
            </View>

            <View style={styles.statBox}>
              <View style={[styles.statIconContainer, { backgroundColor: "#ddf9f4" }]}>
                <Ionicons name="trending-up-outline" size={20} color="#1a8a74" />
              </View>
              <Text style={styles.statNumber}>
                {courses.length > 0
                  ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length)
                  : 0}%
              </Text>
              <Text style={styles.statLabel}>Avg Progress</Text>
            </View>

            <View style={styles.statBox}>
              <View style={[styles.statIconContainer, { backgroundColor: "#fff1e9" }]}>
                <Ionicons name="ribbon-outline" size={20} color="#ff9a62" />
              </View>
              <Text style={styles.statNumber}>{stats.certificates}</Text>
              <Text style={styles.statLabel}>Certificates</Text>
            </View>
          </View>
          <View style={styles.tabsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsContent}
            >
              {tabs.map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setActiveTab(item)}
                  style={[
                    styles.tab,
                    activeTab === item && styles.activeTab,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabText,
                      activeTab === item && styles.activeTabText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          {searchQuery.length > 0 && (
            <View style={styles.searchResultsInfo}>
              <Text style={styles.searchResultsText}>
                Found {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} for "{searchQuery}"
              </Text>
            </View>
          )}
          <View style={styles.courseList}>
            {filteredCourses.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="book-outline" size={64} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>
                  {searchQuery.length > 0 ? 'No matching courses found' : 'No courses found'}
                </Text>
                <Text style={styles.emptySubText}>
                  {searchQuery.length > 0
                    ? `Try adjusting your search for "${searchQuery}"`
                    : activeTab === "All Courses"
                      ? "You haven't enrolled in any courses yet"
                      : `No  courses available`}
                </Text>
              </View>
            ) : (
              filteredCourses.map((item) => (
                <View key={item.id}>
                  {renderCourseCard({ item })}
                </View>
              ))
            )}
          </View>
          <RecommendedCard />
        </ScrollView>
        <BottomNavigator />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",

  },
  container: {
    flex: 1,
    backgroundColor: "#F5F7F8",
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F8',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F8',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
  },
  errorSubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1ea76b',
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  header: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    zIndex: 10, 
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 8, 
    paddingBottom: 12, 
    backgroundColor: "#FFF",
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
  },
  backButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#f7faf8",
    justifyContent: "center",
    alignItems: "center",
  },
  searchButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#F7FAF8",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 26,
    fontWeight: "700",
    color: "#1F2937",
    textAlign: "center",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAF8",
    borderRadius: 12,
    paddingHorizontal: 12,
    marginHorizontal: 10,
    height: 40,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#1F2937",
    paddingVertical: 8,
  },
  clearButton: {
    padding: 4,
  },
  searchResultsInfo: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingVertical: 8,
    marginBottom: 4,
  },
  searchResultsText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  scrollContent: {
    paddingTop: STATUSBAR_HEIGHT + 70,
    paddingBottom: 30,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: "#FFF",
    marginHorizontal: 4,
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#ddf9f4",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    marginTop: 2,
    fontWeight: "500",
  },
  tabsContainer: {
    paddingVertical: 8,
    marginBottom: 8,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  tabsContent: {
    gap: 10,
  },
  tab: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#FFF",
    borderRadius: 22,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    minWidth: 100,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#1ea76b",
  },
  tabText: {
    fontSize: 13,
    color: "#666",
    fontWeight: "500",
  },
  activeTabText: {
    color: "#FFF",
    fontWeight: "600",
  },
  courseList: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginBottom: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: "100%",
    height: 170,
  },
  // Left Badge - In Progress / Completed (Yellow / Green)
  leftBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  // Right Badge - Bestseller (Green)
  rightBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "#10B981",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
  badgeText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
  },
  playButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -24,
    marginTop: -24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cardContent: {
    padding: 16,
  },
  category: {
    color: "#1ea76b",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 4,
    color: "#1F2937",
    lineHeight: 22,
  },
  author: {
    fontSize: 13,
    color: "#777",
    marginTop: 4,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  progressLabel: {
    fontSize: 13,
    color: "#666",
  },
  progressValue: {
    fontSize: 13,
    color: "#16A34A",
    fontWeight: "700",
  },
  progressBarBg: {
    height: 6,
    backgroundColor: "#ECECEC",
    borderRadius: 10,
    marginTop: 6,
  },
  progressBarFill: {
    height: 6,
    backgroundColor: "#1ea76b",
    borderRadius: 10,
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 14,
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  meta: {
    fontSize: 12,
    color: "#999",
    fontWeight: "500",
  },
  continueButton: {
    backgroundColor: "#1ea76b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  continueButtonText: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 13,
  },
  certificateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 6,
  },
  certificateBadgeText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  recommendedContainer: {
    paddingHorizontal: HORIZONTAL_PADDING,
    marginTop: 8,
    marginBottom: 8,
  },
  recommendedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  recommendedHeading: {
    fontSize: 18,
    fontWeight: "700",
    color: "#243B2E",
    lineHeight: 26,
  },
  recommendedBrowse: {
    color: "#1FA463",
    fontWeight: "600",
    fontSize: 14,
    lineHeight: 20,
  },
  recommendedCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 4,
  },
  recommendedImage: {
    width: 50,
    height: 50,
    borderRadius: 14,
  },
  recommendedContent: {
    flex: 1,
    marginHorizontal: 12,
  },
  recommendedLevel: {
    color: "#25B46B",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    lineHeight: 12,
  },
  recommendedTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1E2A22",
    lineHeight: 18,
    flex: 1,
    width: "100%",
  },
  recommendedInfo: {
    marginTop: 8,
    color: "#8A8A8A",
    fontSize: 12,
    lineHeight: 14,
  },
  recommendedButton: {
    backgroundColor: "#EAF8F0",
    paddingHorizontal: 18,
    paddingVertical: 5,
    borderRadius: 10,
  },
  recommendedButtonText: {
    color: "#27AE60",
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
    textAlign: 'center',
  },
});