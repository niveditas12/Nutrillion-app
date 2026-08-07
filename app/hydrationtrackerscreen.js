import { Feather, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { addHydrationLog, getHydrationDashboard } from "../apis/api";
import BottomNavigator from "../components/BottomNavigator";
const { height } = Dimensions.get("window");
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
   return 60; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 60)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};


export default function HydrationTrackerScreen() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isAddingWater, setIsAddingWater] = useState(false);

  const [todaySummary, setTodaySummary] = useState({
    total_ml: 0,
    goal_ml: 2000,
    percentage: 0,
    remaining_ml: 0,
    glass_count: 0,
    goal_display: "2,000 ml"
  });

  const [quickAddOptions, setQuickAddOptions] = useState([100, 200, 250, 300]);
  const [glassOptions, setGlassOptions] = useState([150, 200, 250, 300]);
  const [todayLogs, setTodayLogs] = useState([]);
  const [weeklyDays, setWeeklyDays] = useState([]);
  const [userSettings, setUserSettings] = useState({
    daily_goal: 2000,
    preferred_glass_size: 250
  });
  const [stats, setStats] = useState({
    today_total: 0,
    week_total: 0,
    glass_count: 0,
    streak: 0,
    best_day: { total: 0, day: "" }
  });
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [selectedReminder, setSelectedReminder] = useState("Every 2 hrs");
  const [selectedAmount, setSelectedAmount] = useState("250");
  const [selectedSource, setSelectedSource] = useState("glass");
  const [userName, setUserName] = useState("User");
  const [todayDate, setTodayDate] = useState("");

  useEffect(() => {
    fetchHydrationData();
  }, []);

  const fetchHydrationData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getHydrationDashboard();

      if (response.success && response.data) {
        const data = response.data;
        setDashboardData(data);

        if (data.header) {
          setTodayDate(data.header.today || "Tuesday, 14 July");
          setUserName(data.header.user?.name || "User");
        }

        if (data.today_summary) {
          setTodaySummary({
            total_ml: data.today_summary.total_ml || 0,
            goal_ml: data.today_summary.goal_ml || 2000,
            percentage: data.today_summary.percentage || 0,
            remaining_ml: data.today_summary.remaining_ml || 0,
            glass_count: data.today_summary.glass_count || 0,
            goal_display: data.today_summary.goal_display || "2,000 ml"
          });
        }

        if (data.quick_add_options && data.quick_add_options.length > 0) {
          setQuickAddOptions(data.quick_add_options);
        }

        if (data.glass_options && data.glass_options.length > 0) {
          setGlassOptions(data.glass_options);
        }

        if (data.today_logs && data.today_logs.length > 0) {
          setTodayLogs(data.today_logs);
        }

        if (data.weekly_summary && data.weekly_summary.days) {
          setWeeklyDays(data.weekly_summary.days);
        }

        if (data.user_settings) {
          setUserSettings({
            daily_goal: data.user_settings.daily_goal || 2000,
            preferred_glass_size: data.user_settings.preferred_glass_size || 250
          });
        }

        if (data.stats) {
          setStats({
            today_total: data.stats.today_total || 0,
            week_total: data.stats.week_total || 0,
            glass_count: data.stats.glass_count || 0,
            streak: data.stats.streak || 0,
            best_day: data.stats.best_day || { total: 0, day: "" }
          });
        }

        if (data.reminder_settings) {
          setReminderEnabled(data.reminder_settings.is_enabled !== undefined ? data.reminder_settings.is_enabled : true);
          const frequencies = data.reminder_settings.frequencies || [];
          const defaultFreq = data.reminder_settings.default_frequency || "every_2_hours";
          const freqMap = {
            "every_30_min": "Every 30 min",
            "every_hour": "Every hour",
            "every_2_hours": "Every 2 hrs",
            "morning_only": "Morning only",
            "custom": "Custom"
          };
          setSelectedReminder(freqMap[defaultFreq] || "Every 2 hrs");
        }

      } else {
        setError(response.message || "Failed to load hydration data");
      }
    } catch (error) {
      console.error("Error fetching hydration data:", error);
      setError(error.message || "Failed to load hydration data");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleEditGoal = () => {
    router.push('/hydrationsettingsscreen');
  };

  const handleViewAll = () => {
    router.push('/hydrationhistoryscreen');
  };

  const handleAddWater = async () => {
    const amount = parseInt(selectedAmount) || 250;

    if (isAddingWater) {
      return;
    }

    try {
      setIsAddingWater(true);

      const response = await addHydrationLog(amount, selectedSource);

      if (response && response.success === true) {
        setTodaySummary(prev => ({
          ...prev,
          total_ml: prev.total_ml + amount,
          remaining_ml: prev.remaining_ml - amount,
          percentage: ((prev.total_ml + amount) / prev.goal_ml) * 100,
          glass_count: prev.glass_count + 1
        }));

        Alert.alert("Success", `Added ${amount}ml of water! 💧`);
        await fetchHydrationData();
      } else {
        Alert.alert("Error", response?.message || "Failed to add water. Please try again.");
      }
    } catch (error) {
      console.error("Error in handleAddWater:", error);
      if (error.response) {
        Alert.alert("Error", error.response.data?.message || `Server error (${error.response.status})`);
      } else if (error.request) {
        Alert.alert("Error", "No response from server. Please check your internet connection.");
      } else {
        Alert.alert("Error", error.message || "Failed to add water. Please try again.");
      }
    } finally {
      setIsAddingWater(false);
    }
  };

  const handleAddWaterPress = () => {
    const amount = parseInt(selectedAmount) || 250;

    Alert.alert(
      "Add Water",
      `Add ${amount}ml of water?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Add",
          onPress: () => {
            handleAddWater();
          }
        }
      ]
    );
  };

  const handleOpenSettings = () => {
    router.push('/hydrationsettingsscreen');
  };

  const handleOpenHistory = () => {
    router.push('/hydrationhistoryscreen');
  };

  const formatAmount = (ml) => {
    return `${ml} ml`;
  };

  // ✅ FIXED: Period label with proper AM/PM handling
  const getPeriodLabel = (time) => {
    if (!time) return "";

    try {
      // Agar time "01:05 PM" format mein hai
      if (time.includes('AM') || time.includes('PM')) {
        const [timePart, ampm] = time.split(' ');
        const [hourStr] = timePart.split(':');
        let hour = parseInt(hourStr);

        // Convert to 24-hour format
        if (ampm === 'PM' && hour !== 12) {
          hour += 12;
        } else if (ampm === 'AM' && hour === 12) {
          hour = 0;
        }

        if (hour < 12) return "Morning";
        if (hour < 17) return "Afternoon";
        return "Evening";
      }

      // Agar time "HH:MM" format mein hai (24-hour)
      if (time.includes(':')) {
        const hour = parseInt(time.split(":")[0]);
        if (hour < 12) return "Morning";
        if (hour < 17) return "Afternoon";
        return "Evening";
      }

      return "";
    } catch (error) {
      console.error("Error parsing time:", error);
      return "";
    }
  };

  // ✅ FIXED: Time formatting
  const formatTime = (timeString) => {
    if (!timeString) return "";
    return timeString; // API se already formatted aa raha hai
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0F8EC6" />
          <Text style={styles.loadingText}>Loading hydration data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Failed to load data</Text>
          <Text style={styles.errorSubText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchHydrationData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={22} color="#1F3C32" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Hydration Tracker</Text>

        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.iconButton} onPress={handleOpenHistory}>
            <Ionicons name="time-outline" size={20} color="#1F3C32" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.iconButton, { marginLeft: 8 }]}
            onPress={handleOpenSettings}
          >
            <Ionicons name="settings-outline" size={20} color="#1F3C32" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <LinearGradient
          colors={["#0D7892", "#23A5B8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={styles.dateRow}>
            <View style={styles.dateRowContainer}>
              <Text style={styles.todayText}>TODAY</Text>
              <Text style={styles.dateText}>{todayDate}</Text>
            </View>
            {/* <TouchableOpacity style={styles.goalBtn} onPress={handleEditGoal}>
              <Text style={styles.goalText}>Edit Goal</Text>
            </TouchableOpacity> */}
          </View>

          <Text style={styles.cardTitle}>Today's Water Intake</Text>

          <View style={styles.contentRow}>
            <View style={styles.progressWrapper}>

              <View style={styles.progressCircle}>
                <View style={styles.progressRing}>
                  <View
                    style={[
                      styles.progressFillRing,
                      {
                        transform: [
                          {
                            rotate: `${Math.min((todaySummary.percentage / 100) * 360, 360)}deg`
                          }
                        ],
                      }
                    ]}
                  />
                </View>
                <View style={styles.progressText}>
                  <Text style={styles.percent}>{Math.round(todaySummary.percentage)}%</Text>
                  <Text style={styles.progressLabel}>
                    {todaySummary.percentage >= 100 ? 'Completed ' : 'Remaining'}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.stats}>
              <View style={styles.glassStatRow}>
                <View style={styles.iconBox}>
                  <Ionicons name="water-outline" size={20} color="#fff" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.statValue}>{todaySummary.total_ml} ml</Text>
                  <Text style={styles.statLabel}>Consumed</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.glassStatRow}>
                <View style={styles.iconBox}>
                  <Ionicons name="flag-outline" size={20} color="#fff" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.statValue}>{todaySummary.goal_display}</Text>
                  <Text style={styles.statLabel}>Goal</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <View style={styles.glassStatRow}>
                <View style={styles.iconBox}>
                  <Feather name="droplet" size={20} color="#fff" />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.statValue}>{todaySummary.remaining_ml} ml</Text>
                  <Text style={styles.statLabel}>Remaining</Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.bottomInfo}>
            <Ionicons name="bulb-outline" size={15} color="#fff" />
            <Text style={styles.bottomText}>
              You're only {todaySummary.remaining_ml} ml away from today's hydration goal. Keep going!
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.glassSectionWrapper}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>TODAY'S GLASSES</Text>
            {/* <View style={styles.glassCountBadge}>
              <Text style={styles.glassCountText}>{todaySummary.glass_count}</Text>
            </View> */}
          </View>
<ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  style={styles.glassScroll}
>
  {/* ✅ Map through todayLogs instead of glassOptions */}
  {todayLogs.map((log, index) => (
    <TouchableOpacity
      key={log.id || index}
      style={[
        styles.glassCard,
        index < todaySummary.glass_count && styles.activeGlass,
      ]}
    >
      <Ionicons
        name="water-outline"
        size={22}
        color={index < todaySummary.glass_count ? "#169FD8" : "#C8CDD2"}
      />
      <Text
        style={[
          styles.glassAmount,
          index < todaySummary.glass_count && { color: "#169FD8" },
        ]}
      >
        {log.amount_ml}ml
      </Text>
      <Text style={styles.glassTime}>
        {log.time || ""}
      </Text>
    </TouchableOpacity>
  ))}
</ScrollView>
        </View>

        <View style={styles.quickAddSectionWrapper}>
          <Text style={styles.sectionTitle}>QUICK ADD WATER</Text>

          <View style={styles.quickContainer}>
            {quickAddOptions.map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => {
                  setSelectedAmount(item.toString());
                }}
                style={[
                  styles.quickBtn,
                  parseInt(selectedAmount) === item && styles.quickSelected,
                ]}
              >
                <Text
                  style={[
                    styles.quickText,
                    parseInt(selectedAmount) === item && {
                      color: "#fff",
                    },
                  ]}
                >
                  {item} ml
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="water" size={18} color="#777" />
            <TextInput
              value={selectedAmount}
              onChangeText={(text) => {
                setSelectedAmount(text);
              }}
              keyboardType="numeric"
              style={styles.input}
            />
            <Text style={styles.ml}>ml</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.waterAddButton,
              isAddingWater && styles.disabledButton
            ]}
            onPress={() => {
              if (isAddingWater) {
                return;
              }

              const amount = parseInt(selectedAmount) || 250;

              Alert.alert(
                "Add Water",
                `Add ${amount}ml of water?`,
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Add",
                    onPress: () => {
                      handleAddWater();
                    }
                  }
                ]
              );
            }}
            disabled={false}
          >
            {isAddingWater ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="add" size={22} color="#fff" />
                <Text style={styles.waterAddText}>Add Water</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.statsSectionWrapper}>
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: "#E8F7FF" }]}>
                <Ionicons name="water-outline" size={20} color="#1AA0D8" />
              </View>
              <Text style={styles.statNumber}>{stats.streak}</Text>
              <Text style={styles.statTitle}>Day Streak</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: "#FFF7E5" }]}>
                <Ionicons name="trophy-outline" size={20} color="#F5B301" />
              </View>
              <Text style={styles.statNumber}>{stats.best_day?.total || 0}ml</Text>
              <Text style={styles.statTitle}>Best Day</Text>
            </View>

            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: "#EAFBF2" }]}>
                <Ionicons name="water" size={20} color="#28C76F" />
              </View>
              <Text style={styles.statNumber}>{stats.week_total}ml</Text>
              <Text style={styles.statTitle}>Weekly Total</Text>
            </View>
          </View>
        </View>

        <View style={styles.chartSectionWrapper}>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>THIS WEEK</Text>
            <Text style={styles.avgText}>Avg {Math.round(stats.week_total / 7)} ml/day</Text>
          </View>

          <View style={styles.waterChart}>
            {weeklyDays.map((item, index) => {
              const isToday = item.date === new Date().toISOString().split('T')[0];
              const percentage = Math.min(item.percentage || 0, 100);
              return (
                <View key={index} style={styles.barWrapper}>
                  <View style={styles.barBg}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${percentage}%`,
                          backgroundColor: isToday
                            ? "#0F8EC6"
                            : percentage >= 80 ? "#47C58D" : "#D6E8F5",
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.barDay}>{item.day}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#47C58D" }]} />
              <Text style={styles.legendText}>Goal Met</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#D6E8F5" }]} />
              <Text style={styles.legendText}>Below Goal</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#0F8EC6" }]} />
              <Text style={styles.legendText}>Today</Text>
            </View>
          </View>
        </View>

        <View style={styles.logSection}>
          <View style={styles.logHeader}>
            <Text style={styles.logTitle}>TODAY'S LOG</Text>
            <TouchableOpacity onPress={handleViewAll}>
              <Text style={styles.logViewAll}>View All</Text>
            </TouchableOpacity>
          </View>
          {todayLogs.map((item) => {
            const time = item.time || formatTime(item.date);
            return (
              <View key={item.id} style={styles.logCard}>
                <View style={styles.logLeft}>
                  <View style={styles.logIconContainer}>
                    <Ionicons name="water-outline" size={18} color="#00A6E7" />
                  </View>
                  <View>
                    <Text style={styles.logAmountText}>
                      {item.amount_ml} ml · {item.source || "Glass"}
                    </Text>
                    <Text style={styles.logTimeText}>{time}</Text>
                  </View>
                </View>
                <Text style={styles.logPeriod}>{getPeriodLabel(item.time)}</Text>
              </View>
            );
          })}

          {todayLogs.length === 0 && (
            <View style={styles.emptyLogContainer}>
              <Text style={styles.emptyLogText}>No logs for today</Text>
              <Text style={styles.emptyLogSubText}>Start tracking your water intake!</Text>
            </View>
          )}
        </View>

        <View style={styles.reminderContainer}>
          <View style={styles.reminderHeader}>
            <Text style={styles.reminderTitle}>Hydration Reminders</Text>

            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              thumbColor="#fff"
              trackColor={{ false: "#ccc", true: "#16A5D8" }}
            />
          </View>

          <View style={styles.chipContainer}>
            {["Every 2 hrs", "Every hour", "Morning only", "Custom"].map((item) => (
              <TouchableOpacity
                key={item}
                onPress={() => setSelectedReminder(item)}
                style={[
                  styles.chip,
                  selectedReminder === item && styles.activeChip,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selectedReminder === item && styles.activeChipText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

        </View>

      </ScrollView>
      <BottomNavigator />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FA",
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F8FA',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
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
    backgroundColor: '#0F8EC6',
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  emptyLogContainer: {
    padding: 30,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 18,
  },
  emptyLogText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  emptyLogSubText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  scrollContent: {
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
    fontSize: 20,
    fontWeight: "700",
    color: "#20352C",
    flex: 1,
    marginLeft: 12,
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
  },


  dateRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  dateRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  todayText: {
    fontSize: 11,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  goalBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  goalText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 13,
  },

  card: {
    marginHorizontal: 16,
    borderRadius: 22,
    padding: 15,
    elevation: 6,
    shadowColor: "#0D7892",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    marginTop: 16,
  },
  cardTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 22,
    marginBottom: 10,
    marginTop: 4,
  },
  contentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  progressWrapper: {
    justifyContent: "center",
    alignItems: "center",
  },
  // Replace the progressRing and progressFillRing styles with:

  progressCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  progressRing: {
    position: "absolute",
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 6,
    borderColor: "rgba(255,255,255,0.2)",
    overflow: "hidden",
  },
  progressFillRing: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 6,
    borderColor: "#fff",
    borderRadius: 45,
    borderTopColor: "transparent",
    borderRightColor: "transparent",
    borderBottomColor: "transparent",
    borderLeftColor: "transparent",
  },
  progressText: {
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  percent: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  progressLabel: {
    color: "#fff",
    fontSize: 11,
    marginTop: 2,
  },

  stats: {
    flex: 1,
    marginLeft: 25,
    justifyContent: "space-between",
  },

  glassStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    justifyContent: "center",
    alignItems: "center",
  },

  textContainer: {
    marginLeft: 10,
  },

  statValue: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },

  statLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 1,
  },

  divider: {
    height: 1,
    marginVertical: 6,
  },

  bottomInfo: {
    marginTop: 15,
    backgroundColor: "rgba(255,255,255,.15)",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  bottomText: {
    color: "#fff",
    marginLeft: 8,
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7B8794",
    marginBottom: 12,
    letterSpacing: 0.5,
  },

  glassSectionWrapper: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  glassCountBadge: {
    backgroundColor: "#E8F7FF",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },

  glassCountText: {
    color: "#0F8EC6",
    fontWeight: "700",
    fontSize: 14,
  },

  glassScroll: {
    flexGrow: 0,
  },

  glassCard: {
    width: 58,
    height: 78,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E6EDF2",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    backgroundColor: "#fff",
  },

  activeGlass: {
    borderColor: "#9FDDF8",
    backgroundColor: "#F3FBFF",
  },

  glassAmount: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "700",
    color: "#7B8794",
  },

  glassTime: {
    marginTop: 3,
    fontSize: 9,
    color: "#999",
  },

  quickAddSectionWrapper: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

 quickContainer: {
  flexDirection: "row",
  flexWrap: "nowrap", // ✅ wrap se nowrap karein
  marginBottom: 12,
  justifyContent: "space-between", // ✅ Saare options spread ho jayenge
},
  quickBtn: {
    backgroundColor: "#DFF5FD",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    marginRight: 8,
    marginBottom: 10,
  },

  quickSelected: {
    backgroundColor: "#139FD8",
  },

  quickText: {
    color: "#139FD8",
    fontWeight: "700",
    fontSize: 12,
  },

  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7F8",
    borderRadius: 14,
    paddingHorizontal: 15,
    height: 50,
    marginTop: 4,
  },

  input: {
    flex: 1,
    fontSize: 16,
    marginLeft: 10,
    color: "#222",
  },

  ml: {
    color: "#666",
    fontWeight: "600",
  },

  waterAddButton: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: "#0F8EC6",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    shadowColor: "#0F8EC6",
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    zIndex: 999,
    position: 'relative',
  },

  disabledButton: {
    opacity: 0.6,
  },

  waterAddText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 8,
  },

  // DAY STREAK - Separate Container with Shadow
  statsSectionWrapper: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  statCard: {
    width: "31%",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
  },

  statIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },

  statNumber: {
    fontSize: 12,
    fontWeight: "700",
    color: "#23352F",
    marginTop: 8,
  },

  statTitle: {
    fontSize: 11,
    color: "#8B98A4",
    marginTop: 2,
  },

  // WEEKLY CHART - Graph Section
  chartSectionWrapper: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 10,

  },

  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  avgText: {
    color: "#A0AAB5",
    fontSize: 12,
    fontWeight: "500",
  },

  waterChart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 150,
  },

  barWrapper: {
    alignItems: "center",
  },

  barBg: {
    width: 22,
    height: 110,
    backgroundColor: "#EEF5F8",
    borderRadius: 20,
    justifyContent: "flex-end",
    overflow: "hidden",
  },

  barFill: {
    width: "100%",
    borderRadius: 20,
  },

  barDay: {
    marginTop: 8,
    fontSize: 11,
    color: "#8A97A3",
  },

  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 18,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
  },

  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 5,
  },

  legendText: {
    fontSize: 11,
    color: "#7D8792",
  },

  logSection: {
    backgroundColor: "#F7F9FB",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 10,
  },

  logHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },

  logTitle: {
    fontSize: 13,
    color: "#9AA3A8",
    fontWeight: "700",
    letterSpacing: 1,
  },

  logViewAll: {
    color: "#19A7CE",
    fontWeight: "600",
    fontSize: 13,
  },

  logCard: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 15,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 3,
  },

  logLeft: {
    flexDirection: "row",
    alignItems: "center",
  },

  logIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EAF8FE",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  logAmountText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#24333B",
  },

  logTimeText: {
    marginTop: 3,
    fontSize: 12,
    color: "#8A959E",
  },

  logPeriod: {
    fontSize: 12,
    color: "#9AA3A8",
  },

  reminderContainer: {
    marginHorizontal: 16,
    marginTop: 12,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 3,
  },

  reminderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  reminderTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#24333B",
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#F2F4F5",
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 10,
  },

  activeChip: {
    backgroundColor: "#DDF4FC",
  },

  chipText: {
    color: "#7A848B",
    fontSize: 12,
  },

  activeChipText: {
    color: "#169ED8",
    fontWeight: "700",
  },

  nextReminder: {
    backgroundColor: "#F7F8F9",
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  nextReminderText: {
    fontSize: 13,
    color: "#3D4B55",
  },

  editText: {
    color: "#169ED8",
    fontWeight: "700",
    fontSize: 13,
  },
});