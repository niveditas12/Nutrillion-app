import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator, Dimensions, Image, Platform, SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { getUserProfile } from "../apis/api";
import { getHeaderHeight, getStatusBarHeight } from "../apis/statusBar";
import { clearAuthData } from "../apis/storageService";
import BottomNavigator from "../components/BottomNavigator";
import { useToast } from "../components/contexts/ToastContext";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

// ✅ SAHI: Pehle STATUSBAR_HEIGHT define karein
const STATUSBAR_HEIGHT = getStatusBarHeight(); // iPhone: 44, Android: 30
const HEADER_HEIGHT = getHeaderHeight();

// ✅ Platform-specific header paddingTop
const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return STATUSBAR_HEIGHT + 10; // iPhone: 44 + 10 = 54px
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~30 + 70 = ~100px
  }
};

const ProfileScreen = () => {
  const router = useRouter();
  const { showToast } = useToast();

  const scrollViewRef = useRef(null);
  const scrollPosition = useRef(0);

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
const fetchProfileData = async () => {
  try {
    setLoading(true);

    const response = await getUserProfile();

    if (response && response.status === true) {
      setProfileData(response.data);
      setImageError(false);
    } else {
      showToast(
        response?.message || "Failed to load profile",
        "error"
      );
    }
  } catch (error) {
    console.error("Fetch Profile Error:", error);
    showToast(error.message || "Error loading profile", "error");
  } finally {
    setLoading(false);
  }
};
useFocusEffect(
  useCallback(() => {
    fetchProfileData(); 
    
    if (scrollPosition.current > 0) {
      const timer = setTimeout(() => {
        scrollViewRef.current?.scrollTo({
          y: scrollPosition.current,
          animated: false,
        });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [])
);
  const ProfileItem = ({ icon, title, onPress }) => (
    <TouchableOpacity style={styles.itemRow} activeOpacity={0.7} onPress={onPress}>
      <View style={styles.itemIcon}>{icon}</View>
      <Text style={styles.itemText}>{title}</Text>
      <Ionicons name="chevron-forward" size={18} color="#999" />
    </TouchableOpacity>
  );

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await clearAuthData();
      showToast("Logged out successfully", "success");
      router.replace("/login");
    } catch (error) {
      console.error("Logout Error:", error);
      showToast("Logout failed", "error");
    } finally {
      setLogoutLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const getRandomColor = (name) => {
    const colors = [
      '#18B58A', '#22c55e', '#FF8C00', '#FF4444',
      '#9C27B0', '#E91E63', '#00BCD4', '#4CAF50',
      '#FF9800', '#795548', '#607D8B', '#9E9E9E'
    ];
    if (!name) return colors[0];
    const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
    return colors[index];
  };

  const hasBackendImage = () => {
    return profileData?.user?.profile_img && profileData.user.profile_img !== "";
  };

  const formatName = (name) => {
    if (!name) return "User";
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatGender = (gender) => {
    if (!gender) return "Not specified";
    return gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return null;
    try {
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    } catch (error) {
      return null;
    }
  };

  const getAgeGenderText = () => {
    const gender = formatGender(profileData?.gender);
    const age = calculateAge(profileData?.dateOfBirth);

    if (age && gender !== "Not specified") {
      return `${age} Years • ${gender}`;
    } else if (age) {
      return `${age} Years`;
    } else if (gender !== "Not specified") {
      return gender;
    } else {
      return "Age & gender not specified";
    }
  };

  const name = profileData?.user?.name || "User";
  const formattedName = formatName(name);
  const initials = getInitials(name);
  const backgroundColor = getRandomColor(name);
  const backendImage = hasBackendImage();
  const showImage = backendImage && !imageError;

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>My Profile</Text>
          </View>
          <View style={[styles.loadingContainer, { paddingTop: 100 }]}>
            <ActivityIndicator size="large" color="#18B58A" />
            <Text style={styles.loadingText}>Loading profile...</Text>
          </View>
          <BottomNavigator />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>My Profile</Text>
        </View>

       <ScrollView
  ref={scrollViewRef}
  contentContainerStyle={styles.scrollContent}
  showsVerticalScrollIndicator={false}
  onScroll={(event) => {
    scrollPosition.current = event.nativeEvent.contentOffset.y;
  }}
  scrollEventThrottle={16}
>
          <View style={styles.profileCard}>
            <View style={styles.avatarWrapper}>
              {showImage ? (
                <Image
                  source={{ uri: profileData.user.profile_img }}
                  style={styles.profileAvatar}
                  onError={() => setImageError(true)}
                />
              ) : (
                <View style={[styles.initialsAvatar, { backgroundColor }]}>
                  <Text style={styles.initialsText}>{initials}</Text>
                </View>
              )}
              <View style={styles.onlineDot} />
            </View>

            <Text style={styles.name}>{formattedName}</Text>
            <Text style={styles.ageGenderText}>{getAgeGenderText()}</Text>

            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => router.push("/editprofile")}
            >
              <Text style={styles.editText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>EDIT PROFILE</Text>
          <View style={styles.listCard}>
            <ProfileItem
              icon={<Ionicons name="person-outline" size={22} color="#18B58A" />}
              title="Personal Info"
              onPress={() => router.push("/personalinfo")}
            />
            <ProfileItem
              icon={<Ionicons name="medical-outline" size={22} color="#18B58A" />}
              title="Medical Details"
              onPress={() => router.push("/medicaldetail")}
            />
            <ProfileItem
              icon={<Ionicons name="fitness-outline" size={22} color="#18B58A" />}
              title="Lifestyle"
              onPress={() => router.push("/lifestyle")}
            />
            <ProfileItem
              icon={<Ionicons name="restaurant-outline" size={22} color="#18B58A" />}
              title="Dietary Preferences"
              onPress={() => router.push("dietarypreference")}
            />
            <ProfileItem
              icon={<Ionicons name="trending-up-outline" size={22} color="#18B58A" />}
              title="Health Goals"
              onPress={() => router.push("/healthgoal")}
            />
          </View>

          <Text style={styles.sectionTitle}>HEALTH & WELLNESS</Text>
          <View style={styles.listCard}>
            <ProfileItem
              icon={<Ionicons name="calendar-outline" size={22} color="#18B58A" />}
              title="My Appointments"
              onPress={() => router.push("/myappoinments")}
            />
            <ProfileItem
              icon={<Ionicons name="document-text-outline" size={22} color="#18B58A" />}
              title="My Reports"
              onPress={() => router.push("/testreport")}
            />
            <ProfileItem
              icon={<Ionicons name="calendar-outline" size={22} color="#18B58A" />}
              title="Diet Plan"
              onPress={() => router.push("/dietplanscreen")}
            />
          </View>

          <Text style={styles.sectionTitle}>ACCOUNT & SETTINGS</Text>
          <View style={styles.listCard}>
            <ProfileItem
              icon={<Ionicons name="cart-outline" size={22} color="#18B58A" />}
              title="My Purchases / Plans"
              onPress={() => router.push("/purchase")}
            />
            <ProfileItem
              icon={<MaterialIcons name="payment" size={22} color="#18B58A" />}
              title="Payment History"
              onPress={() => router.push("/paymenthistory")}
            />
            <ProfileItem
              icon={<MaterialIcons name="support-agent" size={22} color="#18B58A" />}
              title="Help & Support"
              onPress={() => router.push("/helpsupport")}
            />
            <ProfileItem
              icon={<Ionicons name="document-text-outline" size={22} color="#18B58A" />}
              title="Terms & Conditions"
              onPress={() => router.push("/termsconditions")}
            />
          </View>

          <TouchableOpacity
            style={[styles.logoutBtn, logoutLoading && styles.logoutBtnDisabled]}
            onPress={() => setShowLogoutModal(true)}
            disabled={logoutLoading}
          >
            {logoutLoading ? (
              <ActivityIndicator size="small" color="#EF4444" />
            ) : (
              <Text style={styles.logoutText}>Log Out</Text>
            )}
          </TouchableOpacity>
        </ScrollView>

        <BottomNavigator />
      </View>

      {showLogoutModal && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>Are you sure you want to log out?</Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.cancelText}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={() => {
                  setShowLogoutModal(false);
                  handleLogout();
                }}
              >
                <Text style={styles.confirmText}>Yes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

export default ProfileScreen;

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
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
    paddingBottom: 15,
    backgroundColor: "#FFF",
    borderBottomColor: '#F0F0F0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111",
    textAlign: "center",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getScrollPaddingTop(),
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
  profileCard: {
    backgroundColor: "#FFF",
    borderRadius: 20,
    alignItems: "center",
    marginBottom: 24,
  },
  avatarWrapper: {
    position: "relative",
  },
  profileAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  initialsAvatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    fontSize: 36,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  onlineDot: {
    position: "absolute",
    bottom: 6,
    right: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#22c55e",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 12,
  },
  ageGenderText: {
    fontSize: 15,
    color: "#555",
    marginTop: 4,
    fontWeight: "500",
  },
  subText: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
    marginBottom: 10

  },
  emailText: {
    fontSize: 14,
    color: "#777",
    marginTop: 2,
  },
  editBtn: {
    backgroundColor: "#E6F6F0",
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 15,
  },
  editText: {
    color: "#0f9d58",
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#999",
    marginBottom: 10,
  },
  listCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 20,
    paddingVertical: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#f6fbf9",
    borderRadius: 14,
    marginBottom: 10,
  },
  itemIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#e8f1ef",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  itemText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
    color: "#111",
  },
  logoutBtn: {
    backgroundColor: "#FEF2F2",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#FEE2E2",
  },
  logoutBtnDisabled: {
    opacity: 0.5,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 14,
    fontWeight: "600",
  },
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },

  modalContainer: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
  },

  modalText: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
    marginBottom: 20,
  },

  modalButtons: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 8,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },

  confirmBtn: {
    flex: 1,
    paddingVertical: 10,
    marginLeft: 8,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },

  cancelText: {
    color: "#333",
    fontWeight: "600",
  },

  confirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});