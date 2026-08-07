import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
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

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 10)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60; // iPhone: sirf 10px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};

const tabs = ["All Courses", "In Progress", "Completed", "Not Started"];

const BASE_URL = 'https://web.nutrillion.one';

const VideoModal = ({ visible, videoUrl, videoTitle, onClose }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [videoError, setVideoError] = useState(false);
  
  const getFullVideoUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return url.startsWith('/') ? `${BASE_URL}${url}` : `${BASE_URL}/${url}`;
  };

  const fullVideoUrl = getFullVideoUrl(videoUrl);
  
  const player = useVideoPlayer(fullVideoUrl, player => {
    player.loop = false;
    player.staysActiveInBackground = false;
    if (fullVideoUrl) {
      player.play();
    }
  });

  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener('statusChange', (status) => {
      if (status.status === 'readyToPlay' || status.status === 'loaded') {
        setIsLoading(false);
        setVideoError(false);
      } else if (status.status === 'error') {
        setVideoError(true);
        setIsLoading(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [player]);

  const handleClose = () => {
    if (player) {
      player.pause();
    }
    onClose();
  };

  const handleRetry = () => {
    setVideoError(false);
    setIsLoading(true);
    if (fullVideoUrl && player) {
      player.load(fullVideoUrl);
      player.play();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.videoModalOverlay}>
        <View style={styles.videoModalContainer}>
          <View style={styles.videoModalHeader}>
            <Text style={styles.videoModalTitle} numberOfLines={1}>
              {videoTitle || 'Video Preview'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.videoModalClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.videoPlayerContainer}>
            <VideoView
              style={styles.videoPlayer}
              player={player}
              allowsFullscreen={true}
              contentFit="contain"
              nativeControls={true}
            />

            {isLoading && (
              <View style={styles.videoLoadingOverlay}>
                <ActivityIndicator size="large" color="#22C58B" />
                <Text style={styles.videoLoadingText}>Loading video...</Text>
              </View>
            )}

            {videoError && (
              <View style={styles.videoErrorOverlay}>
                <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
                <Text style={styles.videoErrorText}>Failed to load video</Text>
                <TouchableOpacity style={styles.videoRetryButton} onPress={handleRetry}>
                  <Text style={styles.videoRetryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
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
  
  // Video modal states
  const [videoModalVisible, setVideoModalVisible] = useState(false);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState('');
  const [selectedVideoTitle, setSelectedVideoTitle] = useState('');
  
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
            intro_video_url: course.intro_video_path || null, // Keep as is, VideoModal will handle URL construction
          };
        });

        setCourses(mappedCourses);
        
        if (mappedCourses.length > 0) {
        }
        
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

  const handleCourseClick = (course) => {
        if (course.intro_video_url) {
      setSelectedVideoUrl(course.intro_video_url);
      setSelectedVideoTitle(course.title);
      setVideoModalVisible(true);
    } else {
      handleContinueLearning(course);
    }
  };

  const handleCloseVideoModal = () => {
    setVideoModalVisible(false);
    setSelectedVideoUrl('');
    setSelectedVideoTitle('');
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

  // Render Course Card
  const renderCourseCard = (item) => {
    const getStatusColor = (status) => {
      switch (status) {
        case 'completed': return '#10B981';
        case 'in-progress': return '#F59E0B';
        default: return '#9CA3AF';
      }
    };

    return (
      <View style={styles.card}>
        {/* Entire image area clickable - like web */}
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => handleCourseClick(item)}
        >
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: item.image }}
              style={styles.image}
            />

            {(item.courseStatus === "in-progress" || item.courseStatus === "completed") && (
              <View style={[styles.leftBadge, { backgroundColor: getStatusColor(item.courseStatus) }]}>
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

            {/* Play button overlay - shows when intro video exists */}
            {item.intro_video_url && (
              <View style={styles.playButtonOverlay}>
                <View style={styles.playButton}>
                  <Ionicons name="play" size={24} color="#1DBB93" />
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.cardContent}>
          <Text style={styles.category}>{item.category}</Text>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.author}>{item.instructor}</Text>
          
          {item.courseStatus !== "not-started" && (
            <>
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
            </>
          )}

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

             <TouchableOpacity 
    style={styles.statBox} 
    onPress={() => router.push("/certificatescreen")}
  >
    <View style={[styles.statIconContainer, { backgroundColor: "#fff1e9" }]}>
      <Ionicons name="ribbon-outline" size={20} color="#ff9a62" />
    </View>
    <Text style={styles.statNumber}>{stats.certificates}</Text>
    <Text style={styles.statLabel}>Certificates</Text>
  </TouchableOpacity>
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
                      : `No ${activeTab.toLowerCase()} courses available`}
                </Text>
              </View>
            ) : (
              filteredCourses.map((item) => renderCourseCard(item))
            )}
          </View>
        </ScrollView>

        <BottomNavigator />

        {/* Video Modal - Render only when visible */}
        <VideoModal
          visible={videoModalVisible}
          videoUrl={selectedVideoUrl}
          videoTitle={selectedVideoTitle}
          onClose={handleCloseVideoModal}
        />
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
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
    paddingBottom: 12, 
    backgroundColor: "#FFF",
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
  },
  
  scrollContent: {
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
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
 
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 16,
    paddingBottom: 16,
  },
  // Update the statBox style in styles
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
  // Add this for touch feedback
  opacity: 1,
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
  leftBadge: {
    position: "absolute",
    top: 14,
    left: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
  },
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
  playButtonOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.2)",
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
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
  // Video Modal Styles
  videoModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  videoModalContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  videoModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingBottom: 12,
    backgroundColor: 'rgba(0,0,0,0.8)',
    zIndex: 10,
  },
  videoModalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
    marginRight: 10,
  },
  videoModalClose: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  videoPlayerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
  },
  videoPlayer: {
    width: '100%',
    height: '100%',
  },
  videoLoadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  videoLoadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 14,
  },
  videoErrorOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  videoErrorText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 8,
    marginBottom: 12,
  },
  videoRetryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#22C58B',
    borderRadius: 8,
  },
  videoRetryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});