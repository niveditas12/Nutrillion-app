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
import { getAllCourses } from "../apis/api";
import BottomNavigator from "../components/BottomNavigator";

const { width, height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0;
  } else {
    return STATUSBAR_HEIGHT + 8;
  }
};

const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60;
  } else {
    return STATUSBAR_HEIGHT + 70;
  }
};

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

export default function MyAcademyScreen() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  
  const searchInputRef = useRef(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await getAllCourses();
      
      if (response && response.success) {
        const mappedCourses = response.courses.map((course) => {
          // Calculate price display
          let displayPrice = course.price_formatted || `₹${parseFloat(course.price || 0).toLocaleString('en-IN')}`;
          let displayDiscountPrice = null;
          let showEarlyBird = false;
          let earlyBirdPriceFormatted = null;
          
          // Check for early bird price
          if (course.early_bird_price && parseFloat(course.early_bird_price) > 0) {
            showEarlyBird = true;
            earlyBirdPriceFormatted = course.early_bird_price_formatted || `₹${parseFloat(course.early_bird_price).toLocaleString('en-IN')}`;
          }
          
          // Check for discounted price
          if (course.discounted_price && parseFloat(course.discounted_price) > 0 && 
              parseFloat(course.discounted_price) < parseFloat(course.price || 0)) {
            displayDiscountPrice = course.discounted_price_formatted || `₹${parseFloat(course.discounted_price).toLocaleString('en-IN')}`;
          }

          return {
            id: course.id,
            title: course.title,
            instructor: course.instructor_name || "Instructor",
            image: course.image_url || "",
            duration: course.duration_display || course.duration_text || "N/A",
            category: course.category || "Nutrition",
            level: course.level || "All Levels",
            isBestseller: course.is_bestseller || false,
            slug: course.slug,
            price: course.price ? parseFloat(course.price) : 0,
            price_formatted: displayPrice,
            discountedPrice: course.discounted_price ? parseFloat(course.discounted_price) : null,
            discountedPriceFormatted: displayDiscountPrice,
            earlyBirdPrice: course.early_bird_price ? parseFloat(course.early_bird_price) : null,
            earlyBirdPriceFormatted: earlyBirdPriceFormatted,
            showEarlyBird: showEarlyBird,
            intro_video_url: course.intro_video_path || course.intro_video_url || null,
            isComingSoon: course.is_coming_soon_status || false,
            rating: course.rating_display || "0.0",
            totalRatings: course.total_ratings || 0,
            studentsEnrolled: course.students_enrolled_formatted || "0",
            discountPercentage: course.discount_percentage || 0,
            hasDiscount: course.discounted_price && parseFloat(course.discounted_price) > 0 && 
                        parseFloat(course.discounted_price) < parseFloat(course.price || 0),
          };
        });

        setCourses(mappedCourses);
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

  const handleCourseDetail = (course) => {
    router.push({
      pathname: "/academydetailscreen",
      params: {
        slug: course.slug
      }
    });
  };

  const handleCourseClick = (course) => {
    handleCourseDetail(course);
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

  const renderCourseCard = (item) => {
    const isComingSoon = item.isComingSoon;

    // Determine which price to show
    const getPriceDisplay = () => {
      if (isComingSoon) {
        return {
          mainText: "Price on launch",
          subText: null,
          discountText: null,
        };
      }
      
      if (item.showEarlyBird && item.earlyBirdPriceFormatted) {
        return {
          mainText: item.earlyBirdPriceFormatted,
          subText: item.price_formatted,
          discountText: item.discountPercentage > 0 ? `${item.discountPercentage}% OFF` : null,
        };
      }
      
      if (item.hasDiscount && item.discountedPriceFormatted) {
        return {
          mainText: item.discountedPriceFormatted,
          subText: item.price_formatted,
          discountText: item.discountPercentage > 0 ? `${item.discountPercentage}% OFF` : null,
        };
      }
      
      return {
        mainText: item.price_formatted,
        subText: null,
        discountText: null,
      };
    };

    const priceDisplay = getPriceDisplay();

    return (
      <View style={styles.card}>
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => handleCourseClick(item)}
        >
          <View style={styles.imageWrapper}>
            <Image
              source={{ uri: item.image }}
              style={styles.image}
              onError={(e) => {
                // Handle image error if needed
              }}
            />

            {/* Coming Soon badge - Right side */}
            {isComingSoon && (
              <View style={[styles.rightBadge, { backgroundColor: '#FF7A1A' }]}>
                <Text style={styles.badgeText}>COMING SOON</Text>
              </View>
            )}

            {/* Bestseller badge - Right side (only if not coming soon) */}
            {item.isBestseller && !isComingSoon && (
              <View style={[styles.rightBadge, { backgroundColor: '#1ea76b' }]}>
                <Text style={styles.badgeText}>BESTSELLER</Text>
              </View>
            )}

            {item.intro_video_url && !isComingSoon && (
              <View style={styles.playButtonOverlay}>
                <View style={styles.playButton}>
                  <Ionicons name="play" size={24} color="#1ea76b" />
                </View>
              </View>
            )}
          </View>
        </TouchableOpacity>

        <View style={styles.cardContent}>
          <Text style={styles.category} numberOfLines={1}>{item.category || 'Nutrition'}</Text>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.author} numberOfLines={1}>{item.instructor}</Text>
          
          <View style={styles.ratingRow}>
            <View style={styles.ratingContainer}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.ratingText}>{parseFloat(item.rating).toFixed(1)}</Text>
              {!isComingSoon && (
                <Text style={styles.ratingCount}>({item.totalRatings})</Text>
              )}
            </View>
            {!isComingSoon && (
              <Text style={styles.studentCount}>{item.studentsEnrolled} students</Text>
            )}
          </View>

          <View style={styles.priceRow}>
            {isComingSoon ? (
              <View style={styles.priceContainer}>
                <Text style={styles.comingSoonPrice}>{priceDisplay.mainText}</Text>
              </View>
            ) : (
              <View style={styles.priceContainer}>
                <Text style={styles.priceMain}>{priceDisplay.mainText}</Text>
                {priceDisplay.subText && (
                  <Text style={styles.priceStrikethrough}>{priceDisplay.subText}</Text>
                )}
                {priceDisplay.discountText && (
                  <Text style={styles.discountBadge}>{priceDisplay.discountText}</Text>
                )}
              </View>
            )}
            <Text style={styles.durationText}>⏱ {item.duration}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.continueButton,
              isComingSoon && styles.disabledButton
            ]}
            onPress={() => {
              if (isComingSoon) {
                alert('You will be notified when this course becomes available!');
                return;
              }
              handleCourseDetail(item);
            }}
            disabled={isComingSoon}
          >
            <Text style={[
              styles.continueButtonText,
              isComingSoon && styles.disabledButtonText
            ]}>
              {isComingSoon ? 'Notify Me' : 'Buy Now'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1ea76b" />
          <Text style={styles.loadingText}>Loading courses...</Text>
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
            <Text style={styles.headerTitle}>Courses</Text>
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
                  {searchQuery.length > 0 ? 'No matching courses found' : 'No courses available'}
                </Text>
                <Text style={styles.emptySubText}>
                  {searchQuery.length > 0
                    ? `Try adjusting your search for "${searchQuery}"`
                    : "Check back later for new courses"}
                </Text>
              </View>
            ) : (
              filteredCourses.map((item) => renderCourseCard(item))
            )}
          </View>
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
    paddingTop: getHeaderPaddingTop(),
    paddingBottom: 12, 
    backgroundColor: "#FFF",
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
  },
  scrollContent: {
    paddingTop: getScrollPaddingTop(),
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
  courseList: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 8,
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
  rightBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    zIndex: 1,
  },
  badgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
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
    color: "#16a34a",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    fontSize: 14,
    fontWeight: "700",
    marginTop: 6,
    color: "#1F2937",
    lineHeight: 20,
  },
  author: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 4,
  },
  ratingCount: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 2,
  },
  studentCount: {
    fontSize: 11,
    color: '#6B7280',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    minHeight: 30,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  priceMain: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1ea76b',
  },
  priceStrikethrough: {
    fontSize: 11,
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    fontSize: 9,
    color: '#EF4444',
    fontWeight: '700',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  comingSoonPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6B7280',
  },
  durationText: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  continueButton: {
    backgroundColor: "#1ea76b",
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
    alignItems: 'center',
  },
  continueButtonText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 12,
  },
  disabledButton: {
    backgroundColor: "#D1D5DB",
    opacity: 0.7,
  },
  disabledButtonText: {
    color: "#9CA3AF",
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