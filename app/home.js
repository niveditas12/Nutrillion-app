import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { getUserDashboard } from "../apis/api";
import { getUserData } from "../apis/storageService";
import BottomNavigator from "../components/BottomNavigator";
import { useToast } from "../components/contexts/ToastContext";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const ActionItem = ({ title, iconName, iconSet = Ionicons, iconBg, onPress }) => {
  const Icon = iconSet;
  return (
    <TouchableOpacity onPress={onPress} style={styles.actionItem}>
      <View style={[styles.actionIcon, { backgroundColor: iconBg }]}>
        <Icon name={iconName} size={24} color="#111" />
      </View>
      <Text style={styles.actionText}>{title}</Text>
    </TouchableOpacity>
  );
};

const HomeScreen = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const [userData, setUserData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [imageErrors, setImageErrors] = useState({});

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

  useFocusEffect(
    useCallback(() => {
      loadUserData();
      fetchDashboardData();
    }, [])
  );

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchDashboardData();
  }, []);

  const formatName = (name) => {
    if (!name) return "Guest";
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const getDisplayName = () => {
    if (userData?.name) {
      return formatName(userData.name.split(' ')[0]);
    }
    return "Guest";
  };

  const getProfileImage = () => {
    if (userData) {
      if (userData.profile_img && userData.profile_img !== "") {
        return { uri: userData.profile_img };
      }
    }
    return require("../assets/images/av.jpg");
  };

  const getUpcomingAppointment = () => {
    if (dashboardData?.appointments?.data && dashboardData.appointments.data.length > 0) {
      return dashboardData.appointments.data[0];
    }
    return null;
  };

  const getAppointmentImage = (appointment) => {
    if (appointment?.profile_img && !imageErrors[appointment.id]) {
      return { uri: appointment.profile_img };
    }
    return require("../assets/images/av.jpg");

  };

  const handleImageError = (appointmentId) => {
    setImageErrors(prev => ({ ...prev, [appointmentId]: true }));
  };

  const handleAppointmentPress = (appointment) => {
    router.push({
      pathname: "/appoinmentdetails",
      params: {
        appointmentData: JSON.stringify(appointment)
      }
    });
  };

  const getActivePurchase = () => {
    if (dashboardData?.purchases && dashboardData.purchases.length > 0) {
      return dashboardData.purchases.find(p => p.status === 'active') || dashboardData.purchases[0];
    }
    return null;
  };

  const calculateDaysLeft = (endDate) => {
    const end = new Date(endDate);
    const today = new Date();
    const diffTime = end - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const calculatePercentageCompleted = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();

    const totalDuration = end - start;
    const elapsedDuration = today - start;

    let percentage = Math.min(100, Math.max(0, Math.round((elapsedDuration / totalDuration) * 100)));
    return percentage > 100 ? 100 : percentage;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (error) {
      return dateString;
    }
  };

  const formatShortDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short'
      });
    } catch (error) {
      return dateString;
    }
  };

  const formatTimeTo12Hour = (timeString) => {
    if (!timeString) return 'N/A';

    try {
      let hours, minutes;

      if (timeString.includes(':')) {
        const timeParts = timeString.split(' ');

        if (timeParts.length > 1 && (timeParts[1].toUpperCase().includes('AM') || timeParts[1].toUpperCase().includes('PM'))) {
          return timeString;
        } else {
          const [hourStr, minuteStr] = timeString.split(':');
          hours = parseInt(hourStr, 10);
          minutes = minuteStr;
        }
      } else {
        hours = parseInt(timeString, 10);
        minutes = '00';
      }

      const period = hours >= 12 ? 'PM' : 'AM';
      let hours12 = hours % 12;
      hours12 = hours12 === 0 ? 12 : hours12;

      return `${hours12}:${minutes} ${period}`;
    } catch (error) {
      return timeString;
    }
  };

  const isCallEnabled = (appointment) => {
    if (!appointment) return false;
    const mode = appointment.mode_consultation?.toLowerCase() || '';

    if (mode.includes('video')) {
      return appointment.video_link && appointment.video_link.trim() !== '';
    } else if (mode.includes('voice') || mode.includes('audio')) {
      return appointment.phone_number && appointment.phone_number.trim() !== '';
    }
    return false;
  };

  const handleStartCall = (appointment, event) => {
    event?.stopPropagation();
    if (!appointment) return;

    const mode = appointment.mode_consultation?.toLowerCase() || '';

    if (mode.includes('video')) {
      if (!appointment.video_link) {
        showToast("Video call link not available yet", "error");
        return;
      }
      Linking.openURL(appointment.video_link).catch(() => {
        showToast("Could not open video call link", "error");
      });
    } else if (mode.includes('voice') || mode.includes('audio')) {
      if (!appointment.phone_number) {
        showToast("Audio call number not available yet", "error");
        return;
      }
      Linking.openURL(`tel:${appointment.phone_number}`).catch(() => {
        showToast("Could not open phone dialer", "error");
      });
    } else {
      showToast("Consultation type not supported", "error");
    }
  };

  const handleReadMore = (link) => {
    if (link) {
      Linking.openURL(link).catch(() => {
        showToast("Could not open link", "error");
      });
    }
  };

  const upcomingAppointment = getUpcomingAppointment();
  const activePurchase = getActivePurchase();
  const callEnabled = isCallEnabled(upcomingAppointment);
  const announcements = dashboardData?.announcement || [];

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.fixedHeader}>
            <View>
              <Text style={styles.hello}>
                Hello, {loading ? "..." : getDisplayName()}
              </Text>
              <Text style={styles.subText}>
                Let's check your health status
              </Text>
            </View>
            <TouchableOpacity onPress={() => router.push("/profile")} >
              <Image
                source={getProfileImage()}
                style={styles.avatar}
              />
            </TouchableOpacity>
          </View>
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
          <View>
            <Text style={styles.hello}>
              Hello, {getDisplayName()}
            </Text>
            <Text style={styles.subText}>
              Let's check your health status
            </Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/profile")}>
            <Image
              source={getProfileImage()}
              style={styles.avatar}
            />
          </TouchableOpacity>
        </View>

        <ScrollView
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
          {/* Map through announcements */}
          {announcements.map((announcement, index) => (
            <View key={index} style={styles.card}>
              <Text style={styles.cardTitle}>{announcement.title}</Text>
              <Text style={styles.cardDesc}>
                {announcement.description}
              </Text>
              {announcement.read_more_link && (
                <TouchableOpacity
                  style={styles.readMoreBtn}
                  onPress={() => handleReadMore(announcement.read_more_link)}
                >
                  <Text style={styles.readMoreText}>Read More</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}

          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsRow}>
            <ActionItem
              title="Book Appt"
              iconName="calendar-outline"
              iconSet={Ionicons}
              iconBg="#eff6ff"
              onPress={() => router.push("/appointmentbooking")}
            />
            <ActionItem
              title="Health Packages"
              iconName="cube-outline"
              iconSet={Ionicons}
              iconBg="#f0fdf4"
              onPress={() => router.push("/packages")}
            />
            <ActionItem
              title="Lab Reports"
              iconName="document-text-outline"
              iconSet={Ionicons}
              iconBg="#fef2f2"
              onPress={() => router.push("/testreport")}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Appointments</Text>
            <TouchableOpacity onPress={() => router.push("/myappoinments")}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          {upcomingAppointment ? (
            <TouchableOpacity
              style={styles.appointmentCard}
              onPress={() => handleAppointmentPress(upcomingAppointment)}
              activeOpacity={0.7}
            >
              <View style={styles.appointmentRow}>
                <Image
                  source={getAppointmentImage(upcomingAppointment)}
                  style={styles.doctorImg}
                  onError={() => handleImageError(upcomingAppointment.id)}
                />
                <View style={styles.appointmentInfo}>
                  <Text style={styles.doctorName}>
                    {formatName(upcomingAppointment.name)}
                  </Text>
                  <Text style={styles.doctorRole}>
                    {upcomingAppointment.purpose}
                  </Text>
                </View>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {formatDate(upcomingAppointment.appointment_date) === formatDate(new Date()) ? 'Today' : 'Upcoming'}
                  </Text>
                </View>
              </View>

              <View style={styles.appointmentDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={18} color="#18B58A" />
                  <Text style={styles.detailText}>
                    {formatShortDate(upcomingAppointment.appointment_date)}
                  </Text>
                </View>

                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={18} color="#18B58A" />
                  <Text style={styles.detailText}>
                    {formatTimeTo12Hour(upcomingAppointment.appointment_time)}
                  </Text>
                </View>

                {/* Make the consultation mode item clickable */}
                <TouchableOpacity
                  style={[styles.detailItem, !callEnabled && styles.disabledDetailItem]}
                  onPress={(e) => handleStartCall(upcomingAppointment, e)}
                  disabled={!callEnabled}
                >
                  <Ionicons
                    name={upcomingAppointment.mode_consultation?.toLowerCase().includes('video') ? "videocam-outline" : "call-outline"}
                    size={18}
                    color={callEnabled ? "#18B58A" : "#999"}
                  />
                  <Text style={[styles.detailText, !callEnabled && styles.disabledText]}>
                    {upcomingAppointment.mode_consultation?.charAt(0).toUpperCase() +
                      upcomingAppointment.mode_consultation?.slice(1) || 'Consultation'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Show link info if available */}
              {(upcomingAppointment.video_link || upcomingAppointment.phone_number) && (
                <View style={styles.linkInfo}>
                  <Ionicons
                    name={upcomingAppointment.video_link ? "link-outline" : "call-outline"}
                    size={14}
                    color="#18B58A"
                  />
                  <Text style={styles.linkText} numberOfLines={1}>
                    {upcomingAppointment.video_link || upcomingAppointment.phone_number}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="calendar-outline" size={40} color="#CCC" />
              <Text style={styles.emptyText}>No upcoming appointments</Text>
              <TouchableOpacity
                style={styles.bookButton}
                onPress={() => router.push("/appointmentbooking")}
              >
                <Text style={styles.bookButtonText}>Book Appointment</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.sectionTitle}>My Active Plan</Text>
          {activePurchase ? (
            <View style={styles.planCard}>
              <View style={styles.planHeader}>
                <Text style={styles.planTitle}>
                  {activePurchase.metadata?.program_name || "Health Program"}
                </Text>
                <View style={[
                  styles.planBadge,
                  { backgroundColor: activePurchase.status === 'active' ? '#4CAF50' : '#FF9800' }
                ]}>
                  <Text style={styles.planBadgeText}>
                    {activePurchase.status === 'active' ? 'Active' : 'Pending'}
                  </Text>
                </View>
              </View>

              <View style={styles.planDates}>
                <View style={styles.dateItem}>
                  <Ionicons name="calendar-outline" size={16} color="#FFF" />
                  <Text style={styles.dateText}>
                    Started: {formatDate(activePurchase.start_date)}
                  </Text>
                </View>
                <View style={styles.dateItem}>
                  <Ionicons name="calendar-outline" size={16} color="#FFF" />
                  <Text style={styles.dateText}>
                    Ends: {formatDate(activePurchase.end_date)}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Ionicons name="fitness-outline" size={40} color="#CCC" />
              <Text style={styles.emptyText}>No active plans</Text>
              <TouchableOpacity
                style={styles.bookButton}
                onPress={() => router.push("/packages")}
              >
                <Text style={styles.bookButtonText}>Explore Plans</Text>
              </TouchableOpacity>
            </View>
          )}

        </ScrollView>

        <BottomNavigator />
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
    paddingVertical: height * 0.030
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 40,
  },
  hello: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
  },
  subText: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
    marginBottom: 10
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 120,
    paddingBottom: 20,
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
  card: {
    backgroundColor: "#e6f7f1",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#044e3c",
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 14,
    color: "#555",
    marginBottom: 16,
    lineHeight: 20,
  },
  readMoreBtn: {
    backgroundColor: "#0ca678",
    alignSelf: "flex-start",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  readMoreText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 24,
    marginBottom: 16,
    color: "#111",
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  actionItem: {
    width: "30%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 4,
  },
  actionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
    color: "#111",
  },
  appointmentCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  appointmentRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  doctorImg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginRight: 14,
    borderWidth: 2,
    borderColor: "#F0F0F0",
  },
  appointmentInfo: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  doctorRole: {
    fontSize: 14,
    color: "#777",
  },
  statusBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "600",
  },
  appointmentDetails: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minWidth: 100,
  },
  detailText: {
    fontSize: 14,
    color: "#444",
    fontWeight: "500",
  },
  // New styles for clickable consultation mode
  disabledDetailItem: {
    opacity: 0.5,
  },
  linkInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    backgroundColor: "#F0F9F4",
    padding: 8,
    borderRadius: 6,
  },
  linkText: {
    fontSize: 11,
    color: "#18B58A",
    marginLeft: 4,
    flex: 1,
  },
  disabledText: {
    color: "#999",
  },
  emptyCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 30,
    borderWidth: 1,
    borderColor: "#F0F0F0",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
    marginTop: 12,
    marginBottom: 16,
  },
  bookButton: {
    backgroundColor: "#18B58A",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bookButtonText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "600",
  },
  planCard: {
    backgroundColor: "#04855f",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFF",
    flex: 1,
  },
  planBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginLeft: 10,
  },
  planBadgeText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
  },
  planDates: {
    marginBottom: 16,
    gap: 8,
  },
  dateItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateText: {
    fontSize: 14,
    color: "#E5E7EB",
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  viewAllText: {
    fontSize: 14,
    color: "#18B58A",
    fontWeight: "600",
    paddingTop: 5
  },
});