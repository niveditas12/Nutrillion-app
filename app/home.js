import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Modal,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { getNotifications, getUnreadCount, getUserDashboard, markAllNotificationsAsRead, markNotificationAsRead } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import { getUserData } from "../apis/storageService";
import BottomNavigator from "../components/BottomNavigator";
import { useToast } from "../components/contexts/ToastContext";
import WaterFloatingButton from "./waterfloatingbutton";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const STATUSBAR_HEIGHT = getStatusBarHeight();
const SCROLL_TOP_PADDING = getScrollTopPadding();
const HEADER_HEIGHT = getHeaderHeight();

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 0)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
return 60;  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};
const HomeScreen = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const [userData, setUserData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

  // ✅ Notification states
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  // ✅ NEW: Track if notifications are already loaded
  const isNotificationLoaded = useRef(false);
  const isRefreshingNotifications = useRef(false);

  // ============ LOAD DATA - SIRF EK BAAR ============
  useEffect(() => {
    const loadInitialData = async () => {
      await loadUserData();
      await fetchDashboardData();
      await fetchUnreadCount();
      await fetchNotifications(); // ✅ Sirf ek baar
    };
    
    loadInitialData();
  }, []); // ✅ Empty array - sirf mount pe

  // ============ NOTIFICATION FUNCTIONS ============
  
  // ✅ 1. Fetch notifications - sirf ek baar
  const fetchNotifications = async () => {
    if (isNotificationLoaded.current) return; // ✅ Already loaded, skip
    
    try {
      const response = await getNotifications(0);
      if (response && response.success) {
        setNotifications(response.data?.notifications || []);
        const count = response.data?.unread_count || 0;
        setUnreadCount(count);
        isNotificationLoaded.current = true; // ✅ Mark as loaded
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };

  // ✅ 2. Silent refresh - background mein (no loading state)
  const refreshNotificationsSilently = async () => {
    if (isRefreshingNotifications.current) return; // ✅ Prevent multiple calls
    
    isRefreshingNotifications.current = true;
    try {
      const response = await getNotifications(0);
      if (response && response.success) {
        setNotifications(response.data?.notifications || []);
        const count = response.data?.unread_count || 0;
        setUnreadCount(count);
      }
    } catch (error) {
      console.error("Error refreshing notifications:", error);
    } finally {
      isRefreshingNotifications.current = false;
    }
  };

  // ✅ 3. Fetch unread count - lightweight
  const fetchUnreadCount = async () => {
    try {
      const response = await getUnreadCount();
      if (response && response.success) {
        const count = response.data?.count || response.count || 0;
        setUnreadCount(count);
      }
    } catch (error) {
      console.error("Error fetching unread count:", error);
      setUnreadCount(0);
    }
  };

  // ============ OPEN NOTIFICATION MODAL - SMOOTH ============
  const openNotificationModal = () => {
    setShowNotificationModal(true); // ✅ Instant open - no API call
  };

  // ============ useFocusEffect - SIRF UNREAD COUNT, NO DOUBLE CALL ============
  useFocusEffect(
    useCallback(() => {
      // ✅ Sirf dashboard refresh (lightweight)
      loadUserData();
      fetchDashboardData();
      fetchUnreadCount(); // ✅ Sirf unread count refresh
      // ✅ NOTIFICATIONS SIRF BACKGROUND MEIN REFRESH (no double call)
      refreshNotificationsSilently();
    }, [])
  );

  // ============ OTHER FUNCTIONS ============
  const loadUserData = async () => {
    try {
      const data = await getUserData();
      if (data && data.data) {
        setUserData(data.data);
      } else {
        setUserData(data);
      }
    } catch (error) {
      console.error("Error loading user data:", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await getUserDashboard();
      if (response && response.status === true) {
        setDashboardData(response);
      } else {
        showToast(response?.message || "Failed to load dashboard", "error");
      }
    } catch (error) {
      console.error("Dashboard Error:", error);
      showToast(error.message || "Error loading dashboard", "error");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
    fetchUnreadCount();
    refreshNotificationsSilently();
  }, []);

  const handleNotificationClick = async (item) => {
    if (!item.read_at) {
      try {
        await markNotificationAsRead(item.id);
        // ✅ Remove from list instantly
        setNotifications(prev => prev.filter(n => n.id !== item.id));
        const newCount = Math.max(0, unreadCount - 1);
        setUnreadCount(newCount);
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }
    setShowNotificationModal(false);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications([]);
      setUnreadCount(0);
      showToast("All notifications marked as read", "success");
    } catch (error) {
      console.error("Error marking all as read:", error);
      showToast("Failed to mark all as read", "error");
    }
  };

  const getIconForType = (type) => {
    const iconMap = {
      'course': { name: 'book-outline', color: '#3B82F6' },
      'certificate': { name: 'ribbon-outline', color: '#F59E0B' },
      'general': { name: 'notifications-outline', color: '#15803D' },
    };
    const icon = iconMap[type] || iconMap['general'];
    return <Ionicons name={icon.name} size={18} color={icon.color} />;
  };

  const getTimeAgo = (date) => {
    if (!date) return '';
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffDays / 7);
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffWeeks < 4) return `${diffWeeks}w ago`;
    if (diffMonths < 12) return `${diffMonths}mo ago`;
    return `${diffYears}y ago`;
  };

  const formatName = (name) => {
    if (!name) return "Guest";
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getFullName = () => {
    if (dashboardData?.header?.user_name) {
      return formatName(dashboardData.header.user_name);
    }
    if (userData?.name) {
      return formatName(userData.name);
    }
    return "Guest User";
  };

  const getProfileImage = () => {
    if (dashboardData?.header?.profile_img && dashboardData.header.profile_img !== "") {
      return { uri: dashboardData.header.profile_img };
    }
    if (userData?.profile_img && userData.profile_img !== "") {
      return { uri: userData.profile_img };
    }
    return require("../assets/images/av.jpg");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const getGreetingMessage = () => {
    if (dashboardData?.header?.greeting) {
      return dashboardData.header.greeting;
    }
    return getGreeting();
  };

  const getActiveCourse = () => {
    if (dashboardData?.courses && dashboardData.courses.length > 0) {
      return dashboardData.courses[0];
    }
    return null;
  };

  const getCourseStats = () => {
    return dashboardData?.course_stats || null;
  };

  const getStatsSummary = () => {
    return dashboardData?.stats_summary || null;
  };

  const getTodayGoals = () => {
    return dashboardData?.today_goals?.goals || [];
  };

  const getDayDisplay = () => {
    return dashboardData?.today_goals?.day_display || null;
  };

  const getAnnouncement = () => {
    if (dashboardData?.announcement && dashboardData.announcement.length > 0) {
      return dashboardData.announcement[0];
    }
    return null;
  };

  const getAppointments = () => {
    if (dashboardData?.appointments?.data && dashboardData.appointments.data.length > 0) {
      return dashboardData.appointments.data;
    }
    return [];
  };

  const getInstructor = () => {
    return dashboardData?.instructor || null;
  };

  const getDietPlan = () => {
    return dashboardData?.dietPlan_details || null;
  };

  const getCourseCount = () => {
    return dashboardData?.courseCount || 0;
  };

  const activeCourse = getActiveCourse();
  const courseStats = getCourseStats();
  const statsSummary = getStatsSummary();
  const todayGoals = getTodayGoals();
  const dayDisplay = getDayDisplay();
  const announcement = getAnnouncement();
  const appointments = getAppointments();
  const instructor = getInstructor();
  const dietPlan = getDietPlan();
  const courseCount = getCourseCount();

  const handleWaterFloatingPress = () => {
    router.push('/hydrationtrackerscreen');
  };

  const handleContinueLearning = (course) => {
    const courseId = course?.id || course?.course_id;
    const courseSlug = course?.course_slug || course?.slug;
    const courseTitle = course?.course_title || course?.title || 'Course';
    
    if (courseId) {
      router.push({
        pathname: '/coursemodule',
        params: { 
          courseId: courseId.toString(),
          courseSlug: courseSlug || '',
          courseTitle: courseTitle
        }
      });
    } else if (courseSlug) {
      router.push({
        pathname: '/coursemodule',
        params: { 
          courseSlug: courseSlug,
          courseTitle: courseTitle
        }
      });
    } else {
      showToast("Course ID not available", "error");
    }
  };

  const showGoals = todayGoals.length > 0;
  const showAnnouncement = announcement !== null;
  const showCourse = activeCourse !== null;
  const showAppointments = appointments.length > 0;
  const showDietPlan = dietPlan !== null;

  // ✅ Notification Modal - Smooth Open
  const NotificationModal = () => {
    if (!showNotificationModal) return null;

    return (
      <Modal
        visible={showNotificationModal}
        transparent={false}
        animationType="slide"
        onRequestClose={() => setShowNotificationModal(false)}
      >
        <SafeAreaView style={styles.fullScreenModal}>
          <View style={styles.fullScreenHeader}>
            <TouchableOpacity 
              onPress={() => setShowNotificationModal(false)}
              style={styles.fullScreenBackButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="arrow-back" size={24} color="#1F2937" />
            </TouchableOpacity>
            
            <Text style={styles.fullScreenHeaderTitle}>Notifications</Text>
            
            {unreadCount > 0 && (
              <TouchableOpacity onPress={handleMarkAllRead}>
                <Text style={styles.fullScreenMarkAllText}>Mark all read</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView 
            style={styles.fullScreenContent} 
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.fullScreenContentContainer}
          >
            {notifications.length === 0 ? (
              <View style={styles.fullScreenEmptyContainer}>
                <Ionicons name="notifications-off-outline" size={64} color="#D1D5DB" />
                <Text style={styles.fullScreenEmptyTitle}>No notifications</Text>
                <Text style={styles.fullScreenEmptySubText}>You're all caught up!</Text>
              </View>
            ) : (
              notifications.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.fullScreenNotificationItem}
                  onPress={() => handleNotificationClick(item)}
                  activeOpacity={0.7}
                >
                  <View style={styles.fullScreenIconContainer}>
                    {getIconForType(item.type)}
                  </View>

                  <View style={styles.fullScreenItemContent}>
                    <View style={styles.fullScreenTitleRow}>
                      <Text style={styles.fullScreenItemTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {!item.read_at && <View style={styles.fullScreenUnreadDot} />}
                    </View>
                    {item.description && (
                      <Text style={styles.fullScreenItemDesc} numberOfLines={2}>
                        {item.description}
                      </Text>
                    )}
                    <Text style={styles.fullScreenItemTime}>{getTimeAgo(item.createdAt)}</Text>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    );
  };

  // ============ SECTION COMPONENTS (same as before) ============
  const DietPlanSection = () => {
    if (!dietPlan) return null;
    
    const meals = dietPlan.meals || [];
    if (meals.length === 0) return null;

    return (
      <View style={styles.nutritionCard}>
        <Text style={styles.sectionTitle}>Today's Diet Plan</Text>

        <View style={styles.nutritionHeader}>
          <Text style={styles.nutritionTitle}>{dietPlan.name || "Diet Plan"}</Text>
          <View style={styles.nutritionDayBadge}>
            <Text style={styles.nutritionDayText}>{dietPlan.day || "Day 1"}</Text>
          </View>
        </View>

        <FlatList
          data={meals}
          keyExtractor={(item, index) => item.id || index.toString()}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <View style={styles.nutritionRow}>
              <View style={[styles.nutritionBadge, { backgroundColor: item.bg || "#EAF9F2" }]}>
                <Text style={[styles.nutritionBadgeText, { color: item.color || "#0DBE83" }]}>
                  {item.meal || item.name || "Meal"}
                </Text>
              </View>

              <View style={styles.nutritionMiddle}>
                <Text numberOfLines={1} style={styles.nutritionFood}>
                  {item.food || item.description || "Meal"}
                </Text>
              </View>

              <Text style={styles.nutritionKcal}>
                {item.kcal || item.calories || "---"}
              </Text>

              <View style={styles.nutritionCircle} />
            </View>
          )}
        />
      </View>
    );
  };

  const GoalsSection = () => {
    if (!showGoals) return null;

    return (
      <View style={styles.goalsCard}>
        <View style={styles.goalHeader}>
          <Text style={styles.goalTitle}>Today's Goals</Text>
          {dayDisplay && (
            <View style={styles.dayBadge}>
              <Text style={styles.dayText}>{dayDisplay}</Text>
            </View>
          )}
        </View>

        {todayGoals.map((goal, index) => {
          const isHydration = goal.id === 'hydration';
          const iconName = isHydration ? "water-outline" : "checkmark-done-outline";
          const iconColor = isHydration ? "#28C7C0" : "#1FA971";
          const bgColor = isHydration ? "#E9FBFA" : "#E9F9F1";
          
          return (
            <View key={index} style={styles.goalItem}>
              <View style={styles.goalLeft}>
                <View style={[styles.goalIconContainer, { backgroundColor: bgColor }]}>
                  <Ionicons name={iconName} size={16} color={iconColor} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.goalItemTitle}>{goal.title}</Text>
                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(goal.percentage || 0, 100)}%`,
                          backgroundColor: iconColor,
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>

              <Text style={[styles.progressText, { color: iconColor }]}>
                {Math.round(goal.percentage || 0)}%
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  const StatsRow = () => {
    const courses = courseCount || courseStats?.total_courses || 0;
    const progress = courseStats?.average_progress || statsSummary?.average_progress || 0;
    const streak = statsSummary?.streak_days || 0;

    return (
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{courses}</Text>
          <Text style={styles.statLabel}>Courses</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{progress}%</Text>
          <Text style={styles.statLabel}>Avg Progress</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{streak}</Text>
          <Text style={styles.statLabel}>Day Streak</Text>
        </View>
      </View>
    );
  };

  const CourseSection = () => {
    if (!showCourse) return null;

    return (
      <>
        <Text style={styles.sectionTitle}>My Health Program</Text>
        <View style={styles.programCard}>
          <View style={styles.programBadge}>
            <Text style={styles.programBadgeText}>
              {activeCourse.course_status === 'active' ? 'Active Program' : 'Program'}
            </Text>
          </View>

          <Text style={styles.programTitle}>{activeCourse.course_title}</Text>

          {activeCourse.course_short_description && (
            <Text style={styles.programSubtitle} numberOfLines={2}>
              {activeCourse.course_short_description}
            </Text>
          )}

          <View style={styles.progressContainer}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressLabel}>Progress</Text>
              <Text style={styles.progressPercent}>
                {activeCourse.progress?.percentage || 0}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${activeCourse.progress?.percentage || 0}%` }
                ]}
              />
            </View>
          </View>

          <View style={styles.programFooter}>
            <View style={styles.coachSection}>
              <Image
                source={
                  instructor?.profile_image 
                    ? { uri: instructor.profile_image }
                    : require("../assets/images/av.jpg")
                }
                style={styles.coachImage}
              />

              <View>
                <Text style={styles.coachLabel}>Your Coach</Text>
                <Text style={styles.coachName}>
                  {instructor?.name}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.viewProgramBtn}
              onPress={() => handleContinueLearning(activeCourse)}
            >
              <Text style={styles.viewProgramText}>View Course</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.circleTop} />
          <View style={styles.circleBottom} />
        </View>

        <Text style={styles.sectionTitle}>Continue Learning</Text>
        <View style={styles.learningCard}>
          <View style={styles.imageWrapper}>
            <Image
              source={{
                uri: activeCourse.course_image || "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=900",
              }}
              style={styles.courseImage}
            />

            <View style={styles.progressBadge}>
              <Text style={styles.progressBadgeText}>
                {activeCourse.progress?.status === 'completed' ? 'Completed' : 'In Progress'}
              </Text>
            </View>

            <TouchableOpacity 
              style={styles.playButton}
              onPress={() => handleContinueLearning(activeCourse)}
            >
              <Ionicons name="play-outline" size={30} color="#1DBB93" />
            </TouchableOpacity>
          </View>

          <View style={styles.courseContent}>
            <Text style={styles.courseCategory}>
              {activeCourse.course_category?.toUpperCase() || "COURSE"}
            </Text>

            <Text style={styles.courseTitle} numberOfLines={2}>
              {activeCourse.course_title}
            </Text>

            <Text style={styles.courseModule}>
              {activeCourse.progress?.total_modules || 0} Modules • {activeCourse.progress?.total_videos || 0} Videos
            </Text>

            <View style={styles.progressRow}>
              <Text style={styles.progressText}>Course Progress</Text>
              <Text style={styles.progressValue}>
                {activeCourse.progress?.percentage || 0}%
              </Text>
            </View>

            <View style={styles.courseProgressTrack}>
              <View
                style={[
                  styles.courseProgressFill,
                  { width: `${activeCourse.progress?.percentage || 0}%` },
                ]}
              />
            </View>

            <TouchableOpacity 
              style={styles.continueBtn}
              onPress={() => handleContinueLearning(activeCourse)}
            >
              <Text style={styles.continueBtnText}>
                {activeCourse.progress?.percentage > 0 ? 'Continue Learning' : 'Start Learning'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </>
    );
  };

  const AppointmentsSection = () => {
    if (!showAppointments) return null;

    return (
      <>
        <Text style={styles.sectionTitle}>Upcoming Consultation</Text>
        {appointments.map((appointment, index) => {
          const date = new Date(appointment.appointment_date);
          return (
            <View key={appointment.id || index} style={styles.consultationCard}>
              <View style={styles.dateBox}>
                <Text style={styles.dateNumber}>{date.getDate()}</Text>
                <Text style={styles.dateMonth}>
                  {date.toLocaleString('default', { month: 'short' }).toUpperCase()}
                </Text>
              </View>

              <View style={styles.consultationInfo}>
                <Text style={styles.consultationType}>
                  {appointment.mode_consultation?.toUpperCase() || "CONSULTATION"}
                </Text>

                <Text style={styles.doctorName}>
                  {appointment.name || "Consultation"}
                </Text>

                <Text style={styles.consultationTime}>
                  {appointment.appointment_time}
                </Text>
              </View>

              <Image
                source={
                  appointment.profile_img 
                    ? { uri: appointment.profile_img }
                    : require("../assets/images/av.jpg")
                }
                style={styles.consultationAvatar}
              />
            </View>
          );
        })}
      </>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#18B58A" />
            <Text style={styles.loadingText}>Loading dashboard...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.fixedHeader}>
          <View style={styles.headerRow}>
            <View style={styles.logoContainer}>
              <Image
                source={require("../assets/images/newlogo.png")}
                style={styles.logo}
              />
            </View>

            <View style={styles.rightIcons}>
              <TouchableOpacity 
                onPress={openNotificationModal}
                style={styles.notificationButton}
              >
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color="#1F2937"
                />
                {unreadCount > 0 && (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity onPress={() => router.push("/profile")}>
                <Image source={getProfileImage()} style={styles.profileImage} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <ScrollView
          style={styles.scrollView}  
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#18B58A"]}
              tintColor="#18B58A"
            />
          }
        >
          <View style={styles.fullWidthWrapper}>
            <View style={styles.welcomeCard}>
              <Text style={styles.greeting}>{getGreetingMessage()},</Text>
              <Text style={styles.userName}>{getFullName()}</Text>
              <Text style={styles.subGreeting}>
                Your wellness journey is on track today.
              </Text>

              <StatsRow />
            </View>
          </View>

          {showAnnouncement && (
            <View style={styles.announcementCard}>
              <View style={styles.announcementIcon}>
                <Ionicons name="megaphone-outline" size={20} color="#1FA971" />
              </View>
              <View style={styles.announcementContent}>
                <Text style={styles.announcementTitle}>{announcement.title}</Text>
                <Text style={styles.announcementDesc} numberOfLines={2}>
                  {announcement.description}
                </Text>
              </View>
            </View>
          )}

          <GoalsSection />

          <View style={styles.quickActionsContainer}>
            <Text style={styles.quickActionsHeading}>Quick Actions</Text>

            <View style={styles.quickActionsRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.quickActionItem}
                onPress={() => router.push("/mycoursesscreen")}
              >
                <View style={[styles.quickActionIconBox, { backgroundColor: "#e6f7ee" }]}>
                  <Ionicons name="book-outline" size={23} color="#1ea76b" />
                </View>
                <Text style={styles.quickActionTitle}>My Courses</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.quickActionItem}
                onPress={() => router.push("/appointmentbooking")}
              >
                <View style={[styles.quickActionIconBox, { backgroundColor: "#f6fff6" }]}>
                  <Ionicons name="calendar-outline" size={23} color="#1ea76b" />
                </View>
                <Text style={styles.quickActionTitle}>Book Consult</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.quickActionItem}
                onPress={() => router.push("/dietplanscreen")}
              >
                <View style={[styles.quickActionIconBox, { backgroundColor: "#fff1e9" }]}>
                  <Ionicons name="restaurant-outline" size={23} color="#ff9a62" />
                </View>
                <Text style={styles.quickActionTitle}>Diet Plan</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.quickActionItem}
                onPress={() => router.push("/learningresourcesscreen")}
              >
                <View style={[styles.quickActionIconBox, { backgroundColor: "#edeefe" }]}>
                  <Ionicons name="document-text-outline" size={23} color="#7b86f8" />
                </View>
                <Text style={styles.quickActionTitle}>Resources</Text>
              </TouchableOpacity>
            </View>
          </View>

          <CourseSection />

          <AppointmentsSection />

          <DietPlanSection />

        </ScrollView>

        <WaterFloatingButton onPress={handleWaterFloatingPress} />

        <BottomNavigator />
      </View>

      <NotificationModal />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF",
    position: 'relative', 
  },
 fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFF",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
   
    paddingBottom: 12,
    borderBottomColor: "#F0F0F0",
  },
  scrollView: {
    flex: 1,
    backgroundColor: "#FFF",
  }, 
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  logoContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  logo: {
    width: 100,
    height: 42,
  },
  rightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  notificationButton: {
    position: "relative",
    padding: 4,
  },
  notificationBadge: {
    position: "absolute",
    top: -2,
    right: -4,
    backgroundColor: "#15803D",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "700",
  },
  profileImage: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: "#24b180",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 50,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  fullWidthWrapper: {
    marginHorizontal: -HORIZONTAL_PADDING,
  },
  welcomeCard: {
    marginBottom: 16,
    backgroundColor: "#24b180",
    borderRadius: 0,
    padding: 15,
    overflow: "hidden",
  },
  greeting: {
    color: "#EFFFF8",
    fontSize: 15,
    fontWeight: "400",
    lineHeight: 22,
  },
  userName: {
    color: "#FFF",
    fontSize: 19,
    fontWeight: "700",
    marginTop: 1,
    lineHeight: 26,
  },
  subGreeting: {
    color: "#E8FFF6",
    fontSize: 15,
    marginTop: 1,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
  },
  statCard: {
    width: "30%",
    backgroundColor: "rgba(255,255,255,0.16)",
    borderRadius: 18,
    paddingVertical: 12,
    alignItems: "center",
  },
  statNumber: {
    color: "#FFF",
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 30,
  },
  statLabel: {
    color: "#F2FFFA",
    fontSize: 11,
    marginTop: 2,
    lineHeight: 16,
  },
  announcementCard: {
    backgroundColor: "#F0FDF4",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#D1FAE5",
  },
  announcementIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#DCFCE7",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  announcementContent: {
    flex: 1,
  },
  announcementTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1F2937",
  },
  announcementDesc: {
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
  },
  goalsCard: {
    backgroundColor: "#FFF",
    borderRadius: 26,
    padding: 18,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  goalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  goalTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
    lineHeight: 24,
  },
  dayBadge: {
    backgroundColor: "#E9F9F1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  dayText: {
    color: "#1ea76b",
    fontWeight: "700",
    fontSize: 12,
    lineHeight: 18,
  },
  goalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  goalLeft: {
    flexDirection: "row",
    flex: 1,
    alignItems: "center",
  },
  goalIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  goalItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#263238",
    marginBottom: 6,
    lineHeight: 20,
  },
  progressTrack: {
    height: 5,
    backgroundColor: "#ECECEC",
    borderRadius: 10,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "700",
    marginLeft: 10,
    lineHeight: 20,
  },
  programCard: {
    backgroundColor: "#1FA971",
    overflow: "hidden",
    position: "relative",
    marginBottom: 16,
    borderRadius: 28,
    padding: 15,
  },
  programBadge: {
    backgroundColor: "rgba(255,255,255,0.15)",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 10,
  },
  programBadgeText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },
  programTitle: {
    color: "#FFF",
    fontSize: 19,
    fontWeight: "800",
    lineHeight: 26,
    marginBottom: 6,
    width: "100%",
    flexWrap: "wrap",
  },
  programSubtitle: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 14,
    width: "100%",
  },
  progressContainer: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressLabel: {
    color: "#FFF",
    fontSize: 14,
    lineHeight: 20,
  },
  progressPercent: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 24,
  },
  programFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  coachSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  coachImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: "#FFF",
  },
  coachLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    lineHeight: 18,
  },
  coachName: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 20,
  },
  viewProgramBtn: {
    backgroundColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  viewProgramText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: 18,
  },
  circleTop: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,255,255,0.08)",
    top: -40,
    right: -70,
    pointerEvents: 'none',
  },
  circleBottom: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255,255,255,0.08)",
    bottom: -50,
    right: 30,
    pointerEvents: 'none',
  },
  quickActionsContainer: {
    marginBottom: 16,
  },
  quickActionsHeading: {
    fontSize: 17,
    fontWeight: "700",
    color: "#18332F",
    marginBottom: 14,
    lineHeight: 24,
  },
  quickActionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  quickActionItem: {
    alignItems: "center",
    flex: 1,
  },
  quickActionIconBox: {
    width: 68,
    height: 68,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  quickActionTitle: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 12,
    color: "#1F2D2A",
    fontWeight: "500",
    lineHeight: 16,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 8,
    marginBottom: 14,
    color: "#111",
    lineHeight: 24,
  },
  learningCard: {
    backgroundColor: "#FFF",
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 18,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  imageWrapper: {
    position: "relative",
  },
  courseImage: {
    width: "100%",
    height: 160,
  },
  progressBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#18B57E",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  progressBadgeText: {
    color: "#FFF",
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 16,
  },
  playButton: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginLeft: -26,
    marginTop: -26,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  courseContent: {
    padding: 16,
  },
  courseCategory: {
    fontSize: 11,
    letterSpacing: 1,
    color: "#18B57E",
    fontWeight: "700",
    marginBottom: 6,
    lineHeight: 16,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#18312A",
    lineHeight: 26,
  },
  courseModule: {
    color: "#A0A0A0",
    marginTop: 6,
    marginBottom: 14,
    fontSize: 13,
    lineHeight: 18,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  progressText: {
    color: "#8B8B8B",
    fontSize: 13,
    lineHeight: 18,
  },
  progressValue: {
    color: "#18B57E",
    fontWeight: "700",
    fontSize: 13,
    lineHeight: 18,
  },
  courseProgressTrack: {
    height: 5,
    borderRadius: 8,
    backgroundColor: "#ECECEC",
    overflow: "hidden",
    marginBottom: 16,
  },
  courseProgressFill: {
    height: "100%",
    backgroundColor: "#21ac75",
  },
  continueBtn: {
    backgroundColor: "#1ea76b",
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  continueBtnText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 15,
    lineHeight: 22,
  },
  consultationCard: {
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#808080",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  dateBox: {
    width: 54,
    height: 54,
    borderRadius: 14,
    backgroundColor: "#E9F7F0",
    justifyContent: "center",
    alignItems: "center",
  },
  dateNumber: {
    fontSize: 22,
    color: "#18B57E",
    fontWeight: "800",
    lineHeight: 30,
  },
  dateMonth: {
    color: "#18B57E",
    fontSize: 11,
    fontWeight: "700",
    lineHeight: 16,
  },
  consultationInfo: {
    flex: 1,
    marginLeft: 12,
  },
  consultationType: {
    color: "#18B57E",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1,
    lineHeight: 14,
  },
  doctorName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#18312A",
    marginVertical: 2,
    lineHeight: 20,
  },
  consultationTime: {
    color: "#8C8C8C",
    fontSize: 11,
    lineHeight: 16,
  },
  consultationAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  nutritionCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  nutritionHeader: {
    backgroundColor: "#DDF3F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  nutritionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2F2A",
    lineHeight: 24,
  },
  nutritionDayBadge: {
    backgroundColor: "#18B57E",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  nutritionDayText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
    lineHeight: 18,
  },
  nutritionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#ECECEC",
  },
  nutritionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    minWidth: 62,
    alignItems: "center",
  },
  nutritionBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    lineHeight: 14,
  },
  nutritionMiddle: {
    flex: 1,
    marginHorizontal: 8,
  },
  nutritionFood: {
    fontSize: 14,
    fontWeight: "500",
    color: "#23352F",
    lineHeight: 20,
  },
  nutritionKcal: {
    fontSize: 13,
    color: "#9AA2A8",
    marginRight: 8,
    lineHeight: 20,
  },
  nutritionCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#F2F2F2",
  },

  // ✅ Full Screen Notification Styles
  fullScreenModal: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  fullScreenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 30 : 30,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  fullScreenBackButton: {
    padding: 4,
  },
  fullScreenHeaderTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
    textAlign: 'center',
  },
  fullScreenMarkAllText: {
    fontSize: 13,
    color: '#15803D',
    fontWeight: '500',
    padding: 4,
  },
  fullScreenContent: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  fullScreenContentContainer: {
    paddingBottom: 30,
  },
  fullScreenEmptyContainer: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  fullScreenEmptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
  },
  fullScreenEmptySubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  fullScreenNotificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 14,
    paddingHorizontal: 12,
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  fullScreenIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  fullScreenItemContent: {
    flex: 1,
  },
  fullScreenTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fullScreenItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  fullScreenUnreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#15803D',
    flexShrink: 0,
  },
  fullScreenItemDesc: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
    lineHeight: 18,
  },
  fullScreenItemTime: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
  },
});