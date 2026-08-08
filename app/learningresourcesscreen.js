import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/Feather";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { getMyResources } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";

const { width, height } = Dimensions.get('window');
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();  
// ============================================
// FILTER MODAL COMPONENT - FIXED
// ============================================
const HORIZONTAL_PADDING = 20;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 60)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 40; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};


const FilterModal = ({ visible, onClose, onApply, initialFilters, onSortChange, initialSort }) => {
  const [resourceType, setResourceType] = useState(initialFilters?.resourceType || "All Types");
  const [category, setCategory] = useState(initialFilters?.category || "All Categories");
  const [sortBy, setSortBy] = useState(initialSort || "created_at");

  const resourceTypes = [
    "All Types",
    "ebook", "video", "article", "guide", "template",
    "tool", "course", "other", "attachment", "infographic",
    "checklist", "research"
  ];

  const categories = [
    "All Categories",
    "Nutrition Science", "Gut Health", "Sports Nutrition",
    "Wellness", "Clinical Nutrition", "General"
  ];

  const sortOptions = [
    { label: "Latest", value: "created_at" },
    { label: "Title A-Z", value: "title" },
    { label: "Title Z-A", value: "title_desc" },
  ];

  const handleReset = () => {
    setResourceType("All Types");
    setCategory("All Categories");
    setSortBy("created_at");
  };

  const handleApply = () => {
    onApply({ resourceType, category });
    if (onSortChange) onSortChange(sortBy);
    onClose();
  };

  const handleSortSelect = (value) => {
    setSortBy(value);
  };

  const Chip = ({ title, active, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.activeChip]}
    >
      <Text style={[styles.chipText, active && styles.activeChipText]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        {/* Backdrop - Click anywhere outside to close */}
        <TouchableOpacity 
          style={styles.modalBackdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <View style={styles.modalContainer}>
          <View style={styles.modalDragHandle} />
          
          <ScrollView 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.modalScrollContent}
          >
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>
              <TouchableOpacity onPress={handleReset}>
                <Text style={styles.modalReset}>Reset All</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalHeading}>SORT BY</Text>
            <View style={styles.modalSortContainer}>
              {sortOptions.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.sortOption,
                    sortBy === option.value && styles.sortOptionActive
                  ]}
                  onPress={() => handleSortSelect(option.value)}
                >
                  <Text
                    style={[
                      styles.sortOptionText,
                      sortBy === option.value && styles.sortOptionTextActive
                    ]}
                  >
                    {option.label}
                  </Text>
                  {sortBy === option.value && (
                    <Ionicons name="checkmark" size={18} color="#25C58B" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.modalHeading}>RESOURCE TYPE</Text>
            <View style={styles.modalWrap}>
              {resourceTypes.map((item) => (
                <Chip
                  key={item}
                  title={item.charAt(0).toUpperCase() + item.slice(1)}
                  active={resourceType === item}
                  onPress={() => setResourceType(item)}
                />
              ))}
            </View>

            <Text style={styles.modalHeading}>CATEGORY</Text>
            <View style={styles.modalWrap}>
              {categories.map((item) => (
                <Chip
                  key={item}
                  title={item}
                  active={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>

          <TouchableOpacity style={styles.modalButton} onPress={handleApply}>
            <Text style={styles.modalButtonText}>Show Results</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ============================================
// RESOURCE CARD COMPONENT
// ============================================
const ResourceCard = ({ item, onPress, onBookmark }) => {
  const [isBookmarked, setIsBookmarked] = useState(false);

  const getTypeColor = (type) => {
    const colors = {
      "ebook": "#3CB371",
      "video": "#6C63FF",
      "article": "#4C8BF5",
      "guide": "#FF8C42",
      "template": "#F39C12",
      "tool": "#E74C3C",
      "course": "#2ECC71",
      "other": "#95A5A6",
      "attachment": "#3498DB",
      "infographic": "#F39C12",
      "checklist": "#1ABC9C",
      "research": "#9B59B6",
    };
    return colors[type?.toLowerCase()] || "#6C63FF";
  };

  const getStatusColor = (status) => {
    const colors = {
      "New": "#3CB371",
      "Not Started": "#95A5A6",
      "In Progress": "#F39C12",
      "Completed": "#2ECC71",
    };
    return colors[status] || "#95A5A6";
  };

  const getStatusText = (status) => {
    return status || "Not Started";
  };

  const handleBookmarkPress = (e) => {
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
    if (onBookmark) onBookmark(item, !isBookmarked);
  };

  const displayImage = item.thumbnail || item.image || `https://picsum.photos/80?random=${item.id}`;

  return (
    <TouchableOpacity style={styles.resourceCard} onPress={onPress} activeOpacity={0.7}>
      <Image
        source={{ uri: displayImage }}
        style={styles.resourceImage}
      />
      <View style={styles.resourceContent}>
        <View style={[styles.badge, { backgroundColor: getTypeColor(item.type || "video") }]}>
          <Text style={styles.badgeText}>{item.type || "Video"}</Text>
        </View>
        <Text style={styles.resourceTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.resourceSub} numberOfLines={1}>
          {item.course?.title || item.module?.title || "Course"}
        </Text>
        <Text style={[styles.status, { color: getStatusColor(item.status) }]}>
          {getStatusText(item.status)}
        </Text>
      </View>
      <TouchableOpacity style={styles.viewBtn} onPress={onPress}>
        <Text style={styles.viewText}>View</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

// ============================================
// CONTINUE LEARNING CARD
// ============================================
const ContinueLearningCard = ({ item, onPress }) => (
  <TouchableOpacity style={styles.progressCard} onPress={onPress} activeOpacity={0.7}>
    <Image
      source={{ uri: item.image || `https://picsum.photos/70?random=${item.id}` }}
      style={styles.progressImage}
    />
    <View style={styles.progressContent}>
      <Text style={styles.progressTitle} numberOfLines={1}>
        {item.title || item.course_title}
      </Text>
      <Text style={styles.progressSub} numberOfLines={1}>
        {item.subtitle || item.course_slug || "Course"}
      </Text>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            { width: `${Math.min(item.progress || item.progress_percentage || 0, 100)}%` }
          ]}
        />
      </View>
    </View>
    <Text style={styles.percent}>
      {Math.round(item.progress || item.progress_percentage || 0)}%
    </Text>
  </TouchableOpacity>
);

// ============================================
// MAIN LEARNING RESOURCES SCREEN
// ============================================
export default function LearningResourcesScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [resources, setResources] = useState([]);
  const [continueCourses, setContinueCourses] = useState([]);
  const [stats, setStats] = useState({
    totalResources: 0,
    coursesEnrolled: 0,
    resourcesCompleted: 0,
    savedResources: 0,
    courseCompletion: 0,
    moduleCompletion: 0,
    resourcesViewed: 0,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    resourceType: "All Types",
    category: "All Categories",
  });
  const [sortBy, setSortBy] = useState("created_at");
  const [categories, setCategories] = useState(["All"]);
  const [apiData, setApiData] = useState(null);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await getMyResources();

      if (response.success && response.data) {
        const data = response.data;
        setApiData(data);
        const allResources = [];
        data.grouped?.forEach(group => {
          group.resources?.forEach(resource => {
            allResources.push({
              ...resource,
              id: resource.id || resource.video_id || Math.random().toString(),
              groupName: group.group_name,
              type: resource.type_label || resource.resource_type || "video",
              duration: resource.duration_formatted || "00:00",
              views: resource.views || 0,
              progress: resource.user_progress?.progress || 0,
              status: resource.user_progress?.status || "Not Started",
              rating: resource.rating || "0.0",
              image: resource.thumbnail || resource.cover_image,
              action: resource.user_progress?.progress > 0 ? "Continue" : "Start Learning",
              description: resource.description || '',
              created_at: resource.created_at || null,
              tags: resource.tags || [],
              sections: resource.sections || [],
              transcript: resource.transcript || '',
              objectives: resource.objectives || [],
              prerequisites: resource.prerequisites || [],
              file_url: resource.file_url || null,
              author: resource.author || null,
              course: resource.course || null,
              module: resource.module || null,
              thumbnail: resource.thumbnail || resource.cover_image,
              file_size_formatted: resource.file_size_formatted || '',
              resume_position: resource.user_progress?.resume_position || 0,
              progress_percentage: resource.user_progress?.progress || 0,
              is_featured: resource.is_featured || false,
              badge: resource.badge || null,
              category: resource.category || "General",
            });
          });
        });
        setResources(allResources);
        const progressCourses = data.my_progress?.courses || [];
        const continueData = progressCourses.map(course => ({
          id: course.course_id,
          title: course.course_title,
          subtitle: course.course_slug || "Course",
          progress: course.progress_percentage || 0,
          image: course.course_image,
          status: course.status,
          slug: course.course_slug,
          course_title: course.course_title,
          course_slug: course.course_slug,
          progress_percentage: course.progress_percentage || 0,
        }));
        setContinueCourses(continueData);

        const statsData = data.stats || {};
        const progressSummary = data.my_progress?.summary || {};
        setStats({
          totalResources: statsData.total_resources || 0,
          coursesEnrolled: progressSummary.total_courses || 0,
          resourcesCompleted: progressSummary.completed_courses || 0,
          savedResources: 0,
          courseCompletion: progressSummary.average_progress || 0,
          moduleCompletion: progressSummary.module_completion || 0,
          resourcesViewed: statsData.total_resources_viewed || 0,
        });

        const cats = data.filters?.categories?.map(c => c.category) || [];
        const defaultCategories = ["Nutrition Science", "Gut Health", "Sports Nutrition", "Wellness", "Clinical Nutrition", "General"];
        const allCategories = cats.length > 0 ? cats : defaultCategories;
        setCategories(["All", ...allCategories]);
      } else {
        setError(response?.message || "Failed to load resources");
      }
    } catch (err) {
      console.error("Error fetching resources:", err);
      setError(err.message || "Failed to load resources");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchResources();
  };

  const handleBack = () => {
    router.back();
  };

  const handleResourcePress = (resource) => {
    router.push({
      pathname: '/resourcedetailscreen',
      params: {
        resourceId: resource.id || resource.video_id,
        resourceTitle: resource.title,
        resourceType: resource.type || resource.resource_type || 'video',
        resourceUrl: resource.file_url || '',
        description: resource.description || '',
        thumbnail: resource.thumbnail || resource.cover_image || '',
        duration: resource.duration_formatted || resource.duration || '',
        views: resource.views || 0,
        rating: resource.rating || '',
        author: resource.author?.name || '',
        courseTitle: resource.course?.title || '',
        moduleTitle: resource.module?.title || '',
        progressPercentage: resource.user_progress?.progress || 0,
        resumePosition: resource.user_progress?.resume_position || 0,
        fileSize: resource.file_size_formatted || '',
        objectives: JSON.stringify(resource.objectives || []),
        tags: JSON.stringify(resource.tags || []),
        transcript: resource.transcript || '',
        created_at: resource.created_at || '',
        is_featured: resource.is_featured || false,
        badge: JSON.stringify(resource.badge || null),
      }
    });
  };

  const handleContinuePress = (course) => {
    router.push({
      pathname: '/coursemodules',
      params: { 
        slug: course.slug || course.course_slug,
        courseTitle: course.title || course.course_title,
      }
    });
  };

  const handleFilterApply = (filters) => {
    setFilterOptions(filters);
  };

  const handleSortChange = (sortValue) => {
    setSortBy(sortValue);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterOptions({
      resourceType: "All Types",
      category: "All Categories",
    });
    setSortBy("created_at");
  };

  const handleBookmark = (resource, isBookmarked) => {
  };

  const filteredAndSortedResources = useMemo(() => {
    let filtered = [...resources];

    if (filterOptions.resourceType !== "All Types") {
      filtered = filtered.filter(r => 
        r.type?.toLowerCase() === filterOptions.resourceType.toLowerCase() ||
        r.resource_type?.toLowerCase() === filterOptions.resourceType.toLowerCase()
      );
    }

    if (filterOptions.category !== "All Categories") {
      filtered = filtered.filter(r => 
        r.category === filterOptions.category ||
        r.category?.toLowerCase() === filterOptions.category.toLowerCase()
      );
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(r =>
        r.title?.toLowerCase().includes(query) ||
        r.category?.toLowerCase().includes(query) ||
        r.groupName?.toLowerCase().includes(query) ||
        r.type?.toLowerCase().includes(query) ||
        r.description?.toLowerCase().includes(query)
      );
    }
    switch (sortBy) {
      case "created_at":
        filtered.sort((a, b) => {
          const dateA = a.created_at ? new Date(a.created_at) : new Date(0);
          const dateB = b.created_at ? new Date(b.created_at) : new Date(0);
          return dateB - dateA;
        });
        break;
      case "title":
        filtered.sort((a, b) => {
          const titleA = a.title || '';
          const titleB = b.title || '';
          return titleA.localeCompare(titleB);
        });
        break;
      case "title_desc":
        filtered.sort((a, b) => {
          const titleA = a.title || '';
          const titleB = b.title || '';
          return titleB.localeCompare(titleA);
        });
        break;
      default:
        break;
    }

    return filtered;
  }, [resources, searchQuery, filterOptions, sortBy]);

  const getSortLabel = () => {
    switch (sortBy) {
      case "created_at": return "Latest";
      case "title": return "A-Z";
      case "title_desc": return "Z-A";
      default: return "Sort";
    }
  };

  const statItems = [
    { icon: MaterialIcons, iconName: "library-books", value: stats.totalResources, label: "Resources Available", color: "green" },
    { icon: MaterialIcons, iconName: "play-circle-filled", value: stats.coursesEnrolled, label: "Courses Enrolled", color: "blue" },
    { icon: MaterialIcons, iconName: "check-circle", value: stats.resourcesCompleted, label: "Resources Completed", color: "green" },
    { icon: MaterialIcons, iconName: "bookmark", value: stats.savedResources, label: "Saved Resources", color: "orange" },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#1ea76b" />
            <Text style={styles.loadingText}>Loading resources...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.errorContainer}>
            <Text style={styles.errorEmoji}>⚠️</Text>
            <Text style={styles.errorTitle}>Failed to load resources</Text>
            <Text style={styles.errorSubText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchResources}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.fixedHeader}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="chevron-back" size={24} color="#1F3C32" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Learning Resources</Text>

          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={styles.iconButton}
              onPress={() => setFilterVisible(true)}
            >
              <Icon name="sliders" size={20} color="#1F3C32" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          <View style={styles.statsGrid}>
            {statItems.map((item, i) => (
              <View key={i} style={styles.statsCard}>
                <View style={[styles.statsIconContainer, { backgroundColor: 
                  item.color === 'green' ? '#E8F5E9' : 
                  item.color === 'blue' ? '#E3F2FD' : '#FFF3E0' 
                }]}>
                  <MaterialIcons 
                    name={item.iconName} 
                    size={18} 
                    color={
                      item.color === 'green' ? '#2E7D32' : 
                      item.color === 'blue' ? '#1565C0' : '#E65100'
                    } 
                  />
                </View>
                <Text style={styles.statsValue}>{item.value}</Text>
                <Text style={styles.statsLabel}>{item.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.searchSortRow}>
            <View style={styles.searchBox}>
              <Icon name="search" color="#999" size={18} />
              <TextInput
                placeholder="Search learning resources..."
                style={styles.input}
                placeholderTextColor="#999"
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery("")}>
                  <Icon name="x" size={18} color="#999" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity 
              style={styles.sortButton}
              onPress={() => setFilterVisible(true)}
            >
              <Ionicons name="swap-vertical" size={18} color="#1F2937" />
              <Text style={styles.sortButtonText}>{getSortLabel()}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>
            {filterOptions.resourceType !== "All Types" ? filterOptions.resourceType : "All Resources"}
          </Text>

          {filteredAndSortedResources.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Icon name="search" size={48} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>No resources found</Text>
              <Text style={styles.emptySubText}>
                Try adjusting your filters or search query
              </Text>
              <TouchableOpacity style={styles.clearFiltersBtn} onPress={handleClearFilters}>
                <Text style={styles.clearFiltersBtnText}>Clear Filters</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredAndSortedResources.map((item) => (
              <ResourceCard
                key={item.id}
                item={item}
                onPress={() => handleResourcePress(item)}
                onBookmark={handleBookmark}
              />
            ))
          )}

          {continueCourses.length > 0 && (
            <>
              <View style={styles.continueHeader}>
                <MaterialIcons name="play-circle-filled" size={20} color="#1ea76b" />
                <Text style={styles.sectionTitle}>Continue Learning</Text>
              </View>
              {continueCourses.map((item) => (
                <ContinueLearningCard
                  key={item.id}
                  item={item}
                  onPress={() => handleContinuePress(item)}
                />
              ))}
            </>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>

        <FilterModal
          visible={filterVisible}
          onClose={() => setFilterVisible(false)}
          onApply={handleFilterApply}
          onSortChange={handleSortChange}
          initialFilters={filterOptions}
          initialSort={sortBy}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8FA",
  },
  container: {
    flex: 1,
    backgroundColor: "#F5F6F8",
    position: 'relative',
  },
    
    fixedHeader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F7F7F7",
        borderBottomColor: '#F0F0F0',
    },
    
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#20352C",
    textAlign: "center",
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#F5F6F8",
  },
 
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F6F8',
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
    backgroundColor: '#F5F6F8',
    padding: 20,
  },
  errorEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  errorTitle: {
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
  searchSortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 48,
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    marginLeft: 10,
    flex: 1,
    fontSize: 15,
    color: "#333",
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
    gap: 6,
  },
  sortButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 12,
  },
  statsCard: {
    backgroundColor: '#FFF',
    padding: 12,
    borderRadius: 12,
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  statsIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  statsValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  statsLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  sectionTitle: {
    fontWeight: "700",
    fontSize: 18,
    marginTop: 16,
    marginBottom: 12,
    color: "#1F2937",
  },
  continueHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  resourceCard: {
    backgroundColor: "#fff",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  resourceImage: {
    width: 58,
    height: 58,
    borderRadius: 10,
    marginRight: 12,
  },
  resourceContent: {
    flex: 1,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
  },
  resourceTitle: {
    fontWeight: "700",
    marginTop: 6,
    fontSize: 14,
    color: "#1F2937",
  },
  resourceSub: {
    color: "#888",
    fontSize: 12,
    marginTop: 2,
  },
  status: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: "500",
  },
  viewBtn: {
    backgroundColor: "#24BE8C",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  viewText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  progressCard: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 14,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  progressImage: {
    width: 55,
    height: 55,
    borderRadius: 10,
    marginRight: 12,
  },
  progressContent: {
    flex: 1,
  },
  progressTitle: {
    fontWeight: "700",
    fontSize: 14,
    color: "#1F2937",
  },
  progressSub: {
    fontSize: 12,
    color: "#777",
    marginVertical: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: "#E8E8E8",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    backgroundColor: "#22C58B",
    borderRadius: 4,
  },
  percent: {
    marginLeft: 10,
    fontWeight: "700",
    color: "#22C58B",
    fontSize: 14,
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
  clearFiltersBtn: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#1ea76b',
    borderRadius: 8,
  },
  clearFiltersBtnText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  bottomSpacer: {
    height: 20,
  },

  // ============================================
  // MODAL STYLES - FIXED
  // ============================================
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    paddingBottom: 30,
    maxHeight: "85%",
    position: 'relative',
    zIndex: 10,
  },
  modalDragHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
  },
  modalScrollContent: {
    paddingBottom: 10,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 0,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1F2937",
  },
  modalReset: {
    color: "#25C58B",
    fontWeight: "600",
    fontSize: 15,
  },
  modalHeading: {
    marginTop: 18,
    marginBottom: 12,
    color: "#999",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  modalSortContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 5,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F3F5',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
    flex: 1,
    minWidth: 80,
    justifyContent: 'space-between',
  },
  sortOptionActive: {
    backgroundColor: '#E4F8F0',
    borderWidth: 1,
    borderColor: '#25C58B',
  },
  sortOptionText: {
    fontSize: 14,
    color: '#777',
    fontWeight: '500',
  },
  sortOptionTextActive: {
    color: '#25C58B',
    fontWeight: '600',
  },
  modalWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  chip: {
    backgroundColor: "#F1F3F5",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginRight: 8,
    marginBottom: 10,
  },
  activeChip: {
    backgroundColor: "#E4F8F0",
  },
  chipText: {
    color: "#777",
    fontSize: 13,
  },
  activeChipText: {
    color: "#25C58B",
    fontWeight: "600",
  },
  modalButton: {
    backgroundColor: "#25C58B",
    height: 55,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 15,
    marginBottom: 22,
  },
  modalButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});