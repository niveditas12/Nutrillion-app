import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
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
import { getHydrationSettings, updateHydrationSettings } from "../apis/api";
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

export default function HydrationSettingsScreen() {
  const router = useRouter();
  
  // State for API data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // State mapped from API
  const [selectedTarget, setSelectedTarget] = useState("2,000 ml");
  const [customAmount, setCustomAmount] = useState("");
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [smartReminderEnabled, setSmartReminderEnabled] = useState(true);
  const [selectedFrequency, setSelectedFrequency] = useState("Every 2 hrs");
  const [dashboardWidget, setDashboardWidget] = useState(true);
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("22:30");
  const [preferredUnit, setPreferredUnit] = useState("ml");
  const [glassSize, setGlassSize] = useState(250);
  const [idealIntake, setIdealIntake] = useState(2000);
  const [recommendationMessage, setRecommendationMessage] = useState("");
  const [frequencyOptions, setFrequencyOptions] = useState([]);
  const [goalOptions, setGoalOptions] = useState([1500, 2000, 2500, 3000]);
  const [glassOptions, setGlassOptions] = useState([150, 200, 250, 300]);
  const [nextReminder, setNextReminder] = useState(null);
  const [currentGoal, setCurrentGoal] = useState(2000);

  useEffect(() => {
    fetchSettingsData();
  }, []);

  const fetchSettingsData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getHydrationSettings();
      
      if (response.success && response.data) {
        const data = response.data;
                if (data.hydration_goal) {
          const goal = data.hydration_goal;
          setCurrentGoal(goal.current_goal || 2000);
          setSelectedTarget(`${goal.current_goal?.toLocaleString() || "2,000"} ml`);
          setCustomAmount(goal.custom_amount?.toString() || "");
          setGlassSize(goal.preferred_glass_size || 250);
          setGoalOptions(goal.goal_options || [1500, 2000, 2500, 3000]);
          setGlassOptions(goal.glass_options || [150, 200, 250, 300]);
          setIdealIntake(goal.ideal_intake || 2000);
        }
        
        if (data.reminder_settings) {
          const reminders = data.reminder_settings;
          setReminderEnabled(reminders.hydration_reminders?.enabled !== undefined ? reminders.hydration_reminders.enabled : true);
          setVibrationEnabled(reminders.vibration?.enabled !== undefined ? reminders.vibration.enabled : true);
          setSmartReminderEnabled(reminders.smart_reminders?.enabled !== undefined ? reminders.smart_reminders.enabled : true);
        }
                if (data.reminder_frequency) {
          const freq = data.reminder_frequency;
          const freqMap = {
            "every_30_min": "Every 30 min",
            "every_hour": "Every hour",
            "every_2_hours": "Every 2 hrs",
            "every_3_hours": "Every 3 hrs",
            "morning_only": "Morning only",
            "afternoon_only": "Afternoon only",
            "custom": "Custom schedule"
          };
          const currentFreq = freq.current_frequency || "every_2_hours";
          setSelectedFrequency(freqMap[currentFreq] || "Every 2 hrs");
          setFrequencyOptions(freq.options || []);
        }
                if (data.active_reminder_hours) {
          const hours = data.active_reminder_hours;
          setStartTime(hours.start_time || "07:00");
          setEndTime(hours.end_time || "22:30");
          setNextReminder(hours.next_reminder_display || null);
        }
        
        if (data.principles) {
          const principles = data.principles;
          setPreferredUnit(principles.unit_of_measurement || "ml");
          setDashboardWidget(principles.dashboard_widget_enabled !== undefined ? principles.dashboard_widget_enabled : true);
          if (principles.detail_glass_size) {
            setGlassSize(principles.detail_glass_size);
          }
        }
                if (data.smart_recommendation) {
          const rec = data.smart_recommendation;
          setRecommendationMessage(rec.message || "");
          setIdealIntake(rec.ideal_intake || 2000);
        }
        
        if (data.frequency_options) {
          setFrequencyOptions(data.frequency_options);
        }
        
      } else {
        setError(response.message || "Failed to load settings");
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      setError(error.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleSave = async () => {
    try {
      const dailyGoal = parseInt(selectedTarget.replace(/,/g, '').split(' ')[0]) || 2000;
      const frequencyValue = getFrequencyValue(selectedFrequency);
      
      const settingsData = {
        daily_goal_ml: dailyGoal,
        preferred_glass_size: glassSize,
        reminder_start_time: startTime,
        reminder_end_time: endTime,
        unit_preference: preferredUnit,
        dashboard_widget_enabled: dashboardWidget,
        reminder_frequency: frequencyValue,
        vibration_enabled: vibrationEnabled,
        push_notifications_enabled: reminderEnabled,
        pause_at_night: smartReminderEnabled,
        reminder_active: reminderEnabled
      };      
      const response = await updateHydrationSettings(settingsData);
      
      if (response.success) {
        Alert.alert("Success", "Settings saved successfully!");
        await fetchSettingsData();
      } else {
        Alert.alert("Error", response.message || "Failed to save settings");
      }
    } catch (error) {
      console.error("Error saving settings:", error);
      Alert.alert("Error", error.message || "Failed to save settings");
    }
  };

  const getFrequencyValue = (label) => {
    const freqMap = {
      "Every 30 min": "every_30_min",
      "Every hour": "every_hour",
      "Every 2 hrs": "every_2_hours",
      "Every 3 hrs": "every_3_hours",
      "Morning only": "morning_only",
      "Afternoon only": "afternoon_only",
      "Custom schedule": "custom"
    };
    return freqMap[label] || "every_2_hours";
  };

  const formatAmount = (ml) => {
    return `${ml.toLocaleString()} ml`;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0F8EC6" />
          <Text style={styles.loadingText}>Loading settings...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorTitle}>Failed to load settings</Text>
          <Text style={styles.errorSubText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchSettingsData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F8FA" />
      
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={22} color="#1F3C32" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hydration Settings</Text>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Daily Goal */}
        <Text style={styles.sectionTitle}>DAILY HYDRATION GOAL</Text>

        <LinearGradient
          colors={["#168CB8", "#0B6B99"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.goalCard}
        >
          <Text style={styles.smallTitle}>SET YOUR TARGET</Text>
          <Text style={styles.mainTitle}>How much water per day?</Text>

          <View style={styles.buttonContainer}>
            {goalOptions.map((item) => {
              const label = formatAmount(item);
              return (
                <TouchableOpacity
                  key={item}
                  onPress={() => setSelectedTarget(label)}
                  style={[
                    styles.amountButton,
                    selectedTarget === label && styles.amountButtonActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.amountText,
                      selectedTarget === label && styles.amountTextActive,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.inputBox}>
            <Ionicons name="create-outline" size={18} color="#fff" />
            <TextInput
              placeholder="Custom amount"
              placeholderTextColor="#EAF6FB"
              value={customAmount}
              onChangeText={setCustomAmount}
              style={styles.input}
              keyboardType="numeric"
            />
            <Text style={styles.mlText}>{preferredUnit}</Text>
          </View>

          <View style={styles.noteRow}>
            <Ionicons name="bulb" size={14} color="#FFD978" />
            <Text style={styles.noteText}>
              {recommendationMessage || `Based on your profile, we recommend ${idealIntake} ml/day.`}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.recommendationCard}>
          <View style={styles.recommendationIcon}>
            <Ionicons name="sparkles-outline" size={22} color="#2E9B58" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.recommendationTitle}>Smart Recommendation</Text>
            <Text style={styles.recommendationText}>
              {recommendationMessage || `Based on your profile, your ideal daily water intake is ${idealIntake} ml.`}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>REMINDER SETTINGS</Text>

        <View style={styles.settingContainer}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: "#EAF8FE" }]}>
                <Ionicons name="notifications-outline" size={18} color="#009DD9" />
              </View>
              <View>
                <Text style={styles.settingTitle}>Hydration Reminders</Text>
                <Text style={styles.settingSubTitle}>Push notifications enabled</Text>
              </View>
            </View>
            <Switch
              value={reminderEnabled}
              onValueChange={setReminderEnabled}
              thumbColor="#fff"
              trackColor={{ false: "#D3D7DA", true: "#009DD9" }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: "#FFF5D7" }]}>
                <Ionicons name="phone-portrait-outline" size={18} color="#F2B700" />
              </View>
              <View>
                <Text style={styles.settingTitle}>Vibration</Text>
                <Text style={styles.settingSubTitle}>Vibrate on reminder</Text>
              </View>
            </View>
            <Switch
              value={vibrationEnabled}
              onValueChange={setVibrationEnabled}
              thumbColor="#fff"
              trackColor={{ false: "#D3D7DA", true: "#009DD9" }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIcon, { backgroundColor: "#E8F5E9" }]}>
                <Ionicons name="bulb-outline" size={18} color="#2E9B58" />
              </View>
              <View>
                <Text style={styles.settingTitle}>Smart Reminders</Text>
                <Text style={styles.settingSubTitle}>Pause at night automatically</Text>
              </View>
            </View>
            <Switch
              value={smartReminderEnabled}
              onValueChange={setSmartReminderEnabled}
              thumbColor="#fff"
              trackColor={{ false: "#D3D7DA", true: "#2E9B58" }}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>REMINDER FREQUENCY</Text>

        <View style={styles.frequencyCard}>
          <View style={styles.chipContainer}>
            {frequencyOptions.length > 0 ? (
              frequencyOptions.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  onPress={() => setSelectedFrequency(item.label)}
                  style={[
                    styles.chip,
                    selectedFrequency === item.label && styles.activeChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedFrequency === item.label && styles.activeChipText,
                    ]}
                  >
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))
            ) : (
              ["Every 30 min", "Every hour", "Every 2 hrs", "Every 3 hrs", "Morning only", "Afternoon only", "Custom schedule"].map((item) => (
                <TouchableOpacity
                  key={item}
                  onPress={() => setSelectedFrequency(item)}
                  style={[
                    styles.chip,
                    selectedFrequency === item && styles.activeChip,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      selectedFrequency === item && styles.activeChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </View>

        <Text style={styles.sectionTitle}>ACTIVE REMINDER HOURS</Text>

        <View style={styles.timeCard}>
          <TouchableOpacity style={styles.timeRow}>
            <Text style={styles.rowTitle}>Start Time</Text>
            <View style={styles.rightRow}>
              <View style={styles.timeBadge}>
                <Text style={styles.timeBadgeText}>{startTime}</Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerLine} />

          <TouchableOpacity style={styles.timeRow}>
            <Text style={styles.rowTitle}>End Time</Text>
            <View style={styles.rightRow}>
              <View style={styles.timeBadge}>
                <Text style={styles.timeBadgeText}>{endTime}</Text>
              </View>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerLine} />

          <View style={styles.timeRow}>
            <View>
              <Text style={styles.rowTitle}>Next reminder</Text>
            </View>
            <Text style={styles.nextReminderText}>
              {nextReminder || "Today at 5:20 PM"}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>DISPLAY PREFERENCES</Text>

        <View style={styles.preferenceCard}>
          <TouchableOpacity style={styles.preferenceRow}>
            <View style={styles.leftSection}>
              <View style={[styles.iconBox, { backgroundColor: "#EAF8FE" }]}>
                <Ionicons name="water-outline" size={20} color="#00A2DF" />
              </View>
              <View>
                <Text style={styles.preferenceTitle}>Unit of Measurement</Text>
                <Text style={styles.preferenceSub}>Choose your preferred unit</Text>
              </View>
            </View>
            <View style={styles.rightSection}>
              <Text style={styles.valueText}>{preferredUnit}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerLine} />

          <TouchableOpacity style={styles.preferenceRow}>
            <View style={styles.leftSection}>
              <View style={[styles.iconBox, { backgroundColor: "#FFF5D7" }]}>
                <MaterialCommunityIcons name="cup-water" size={20} color="#F5B400" />
              </View>
              <View>
                <Text style={styles.preferenceTitle}>Default Glass Size</Text>
                <Text style={styles.preferenceSub}>Quick-add default amount</Text>
              </View>
            </View>
            <View style={styles.rightSection}>
              <Text style={styles.valueText}>{glassSize} {preferredUnit}</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.dividerLine} />

          <View style={styles.preferenceRow}>
            <View style={styles.leftSection}>
              <View style={[styles.iconBox, { backgroundColor: "#FFF4D6" }]}>
                <MaterialCommunityIcons name="view-dashboard-outline" size={20} color="#F5B400" />
              </View>
              <View>
                <Text style={styles.preferenceTitle}>Dashboard Widget</Text>
                <Text style={styles.preferenceSub}>Show on home screen</Text>
              </View>
            </View>
            <Switch
              value={dashboardWidget}
              onValueChange={setDashboardWidget}
              thumbColor="#fff"
              trackColor={{ false: "#D7DCE0", true: "#00A2DF" }}
            />
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIcon}>
            <Ionicons name="information-circle-outline" size={18} color="#D38A00" />
          </View>
          <Text style={styles.infoText}>
            Reminders will only be sent during your active hours. Your hydration data is private and never shared without your consent.
          </Text>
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
header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between", 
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
    paddingHorizontal: 16,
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
    textAlign: "center", 
    marginLeft: 0, 
},
 saveButton: {
    backgroundColor: "#2E9B58",
    borderRadius: 25,
    paddingHorizontal: 18,
    paddingVertical: 8,
    minHeight: 34,
    justifyContent: "center",
    alignItems: "center",
},
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
 
  sectionTitle: {
    fontSize: 11,
    color: "#9AA5AE",
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 16, 
  },
  goalCard: {
    borderRadius: 20,
    padding: 16,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    marginBottom: 4,
  },
  smallTitle: {
    color: "#BEEAF8",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
  },
  mainTitle: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
    lineHeight: 30,
    marginBottom: 14,
  },
  buttonContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
  },
  amountButton: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  amountButtonActive: {
    backgroundColor: "#fff",
  },
  amountText: {
    color: "#DFF6FF",
    fontWeight: "600",
    fontSize: 12,
  },
  amountTextActive: {
    color: "#007DB3",
    fontWeight: "700",
  },
  inputBox: {
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    marginLeft: 8,
    color: "#fff",
    fontSize: 15,
    fontWeight: "600",
  },
  mlText: {
    color: "#E9F8FC",
    fontWeight: "700",
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  noteText: {
    flex: 1,
    marginLeft: 8,
    color: "#D8F3FB",
    fontSize: 11,
    lineHeight: 16,
  },
  recommendationCard: {
    marginTop: 14,
    marginBottom: 2,
    backgroundColor: "#DDF4EC",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  recommendationIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#228A58",
    marginBottom: 2,
  },
  recommendationText: {
    color: "#335A48",
    fontSize: 12,
    lineHeight: 17,
  },
  settingContainer: {
    backgroundColor: "#fff",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 4,
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  settingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#24323D",
  },
  settingSubTitle: {
    fontSize: 11,
    color: "#8A959E",
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: "#EEF2F5",
    marginLeft: 62,
  },
  frequencyCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  chip: {
    backgroundColor: "#F4F5F6",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  activeChip: {
    backgroundColor: "#DDF4FC",
  },
  chipText: {
    fontSize: 11,
    color: "#7B858E",
  },
  activeChipText: {
    color: "#0099D9",
    fontWeight: "700",
  },
  timeCard: {
    marginTop: 2,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#28343D",
  },
  rightRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeBadge: {
    backgroundColor: "#DDF4FC",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 8,
  },
  timeBadgeText: {
    color: "#0099D9",
    fontWeight: "700",
    fontSize: 12,
  },
  nextReminderText: {
    fontSize: 13,
    color: "#0099D9",
    fontWeight: "700",
  },
  dividerLine: {
    height: 1,
    backgroundColor: "#EEF2F5",
    marginLeft: 14,
  },
  preferenceCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  preferenceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  preferenceTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#24323D",
  },
  preferenceSub: {
    marginTop: 1,
    fontSize: 11,
    color: "#8A959E",
  },
  valueText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#00A2DF",
    marginRight: 4,
  },
  infoCard: {
    marginTop: 14,
    backgroundColor: "#FFF4C7",
    borderRadius: 16,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    elevation: 3,
  },
  infoIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "#FFE59D",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  infoText: {
    flex: 1,
    color: "#8A6500",
    fontSize: 11,
    lineHeight: 17,
  },
  resetTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FF4D4F",
  },
});