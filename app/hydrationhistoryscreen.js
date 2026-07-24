import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from 'expo-router';
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { getHydrationHistory } from "../apis/api";
import BottomNavigator from "../components/BottomNavigator";
const { height } = Dimensions.get("window");

export default function WaterHistoryScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [historyData, setHistoryData] = useState(null);

  // State for UI
  const [currentMonth, setCurrentMonth] = useState("");
  const [currentMonthIndex, setCurrentMonthIndex] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [calendarDays, setCalendarDays] = useState([]);
  const [overviewData, setOverviewData] = useState({
    goalsMet: 0,
    avgPerDay: 0,
    bestDay: 0,
    lowestDay: 0,
    successRate: 0,
    totalMonth: 0,
  });
  const [streakStats, setStreakStats] = useState({
    currentStreak: 0,
    longestStreak: 0,
    daysOnTrack: 0,
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [dailyIntakeData, setDailyIntakeData] = useState([]);
  const [goalStatus, setGoalStatus] = useState({
    goalMet: 0,
    partial: 0,
    belowGoal: 0,
  });

  useEffect(() => {
    fetchHistoryData();
  }, []);

  const fetchHistoryData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getHydrationHistory();

      if (response.success && response.data) {
        const data = response.data;
        setHistoryData(data);

        // Set current month
        const now = new Date();
        const monthName = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        setCurrentMonth(monthName);
        setCurrentMonthIndex(now.getMonth());
        setCurrentYear(now.getFullYear());

        // Process daily breakdown
        if (data.daily_breakdown && data.daily_breakdown.length > 0) {
          const dailyData = data.daily_breakdown;
          
          // Calculate stats
          let goalsMet = 0;
          let partial = 0;
          let belowGoal = 0;
          let totalIntake = 0;
          let maxDay = 0;
          let minDay = Infinity;
          let daysWithData = 0;

          const dailyIntakeForChart = [];
          
          dailyData.forEach((day) => {
            const total = day.total || 0;
            totalIntake += total;
            if (total > 0) daysWithData++;
            if (total > maxDay) maxDay = total;
            if (total < minDay && total > 0) minDay = total;

            const goal = 2500;
            const percentage = Math.min((total / goal) * 100, 100);
            
            if (total >= goal) {
              goalsMet++;
            } else if (total > 0 && total < goal) {
              partial++;
            } else {
              belowGoal++;
            }

            const dateObj = new Date(day.date);
            const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 3);
            
            dailyIntakeForChart.push({
              day: dayLabel,
              total: total,
              percentage: percentage,
              is_today: dateObj.toDateString() === new Date().toDateString(),
              date: day.date
            });
          });

          const chartData = dailyIntakeForChart.slice(-9);
          setDailyIntakeData(chartData);

          setOverviewData({
            goalsMet: goalsMet,
            avgPerDay: daysWithData > 0 ? Math.round(totalIntake / daysWithData) : 0,
            bestDay: maxDay,
            lowestDay: minDay === Infinity ? 0 : minDay,
            successRate: dailyData.length > 0 ? Math.round((goalsMet / dailyData.length) * 100) : 0,
            totalMonth: totalIntake,
          });

          setGoalStatus({
            goalMet: goalsMet,
            partial: partial,
            belowGoal: belowGoal,
          });

          const streak = calculateStreak(dailyData);
          setStreakStats(streak);

          // Build calendar AFTER data is loaded
          buildCalendar(now.getMonth(), now.getFullYear(), dailyData);
        } else {
          // If no data, build empty calendar
          buildCalendar(new Date().getMonth(), new Date().getFullYear(), []);
        }

        // Set recent logs
        if (data.logs && data.logs.length > 0) {
          const logs = data.logs.slice(0, 5).map(log => ({
            id: log.id,
            amount_ml: log.amount_ml,
            source: log.source || "Glass",
            time: log.time || new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            period: getPeriodLabel(log.time),
            date_display: log.formatted_date
          }));
          setRecentLogs(logs);
        }

      } else {
        setError(response.message || "Failed to load history data");
      }
    } catch (error) {
      console.error("Error fetching history:", error);
      setError(error.message || "Failed to load history data");
    } finally {
      setLoading(false);
    }
  };

  const calculateStreak = (dailyBreakdown) => {
    let currentStreak = 0;
    let longestStreak = 0;
    let daysOnTrack = 0;
    let tempStreak = 0;

    const sorted = [...dailyBreakdown].sort((a, b) => new Date(a.date) - new Date(b.date));
    const goal = 2500;
    
    sorted.forEach((day) => {
      const total = day.total || 0;
      if (total >= goal) {
        tempStreak++;
        daysOnTrack++;
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
      } else {
        tempStreak = 0;
      }
    });

    if (sorted.length > 0) {
      const lastDay = sorted[sorted.length - 1];
      if (lastDay.total >= goal) {
        currentStreak = tempStreak;
      }
    }

    return {
      currentStreak: currentStreak,
      longestStreak: longestStreak,
      daysOnTrack: daysOnTrack,
    };
  };

  const buildCalendar = (month, year, dailyData) => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();

    const calendar = [];
    let week = [];

    // Empty cells for days before first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      week.push("");
    }

    // Fill calendar with days
    for (let day = 1; day <= daysInMonth; day++) {
      week.push(day.toString());

      if (week.length === 7) {
        calendar.push(week);
        week = [];
      }
    }

    // Fill remaining cells
    if (week.length > 0) {
      while (week.length < 7) {
        week.push("");
      }
      calendar.push(week);
    }

    setCalendarDays(calendar);
  };

  // Handle Previous Month
  const handlePrevMonth = () => {
    let newMonth = currentMonthIndex - 1;
    let newYear = currentYear;
    
    if (newMonth < 0) {
      newMonth = 11;
      newYear = currentYear - 1;
    }
    
    setCurrentMonthIndex(newMonth);
    setCurrentYear(newYear);
    
    const monthName = new Date(newYear, newMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    setCurrentMonth(monthName);
    
    // Rebuild calendar for new month
    buildCalendar(newMonth, newYear, historyData?.daily_breakdown || []);
    updateMonthData(newMonth, newYear, historyData?.daily_breakdown || []);
  };

  // Handle Next Month
  const handleNextMonth = () => {
    let newMonth = currentMonthIndex + 1;
    let newYear = currentYear;
    
    if (newMonth > 11) {
      newMonth = 0;
      newYear = currentYear + 1;
    }
    
    setCurrentMonthIndex(newMonth);
    setCurrentYear(newYear);
    
    const monthName = new Date(newYear, newMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    setCurrentMonth(monthName);
    
    // Rebuild calendar for new month
    buildCalendar(newMonth, newYear, historyData?.daily_breakdown || []);
    updateMonthData(newMonth, newYear, historyData?.daily_breakdown || []);
  };

  // Update month data based on selected month
  const updateMonthData = (month, year, dailyData) => {
    if (!dailyData || dailyData.length === 0) {
      setOverviewData({
        goalsMet: 0,
        avgPerDay: 0,
        bestDay: 0,
        lowestDay: 0,
        successRate: 0,
        totalMonth: 0,
      });
      setGoalStatus({
        goalMet: 0,
        partial: 0,
        belowGoal: 0,
      });
      setDailyIntakeData([]);
      return;
    }

    // Filter data for selected month
    const monthData = dailyData.filter(day => {
      const date = new Date(day.date);
      return date.getFullYear() === year && date.getMonth() === month;
    });

    if (monthData.length === 0) {
      setOverviewData({
        goalsMet: 0,
        avgPerDay: 0,
        bestDay: 0,
        lowestDay: 0,
        successRate: 0,
        totalMonth: 0,
      });
      setGoalStatus({
        goalMet: 0,
        partial: 0,
        belowGoal: 0,
      });
      setDailyIntakeData([]);
      return;
    }

    // Calculate stats for selected month
    let goalsMet = 0;
    let partial = 0;
    let belowGoal = 0;
    let totalIntake = 0;
    let maxDay = 0;
    let minDay = Infinity;
    let daysWithData = 0;

    const dailyIntakeForChart = [];
    const goal = 2500;
    
    monthData.forEach((day) => {
      const total = day.total || 0;
      totalIntake += total;
      if (total > 0) daysWithData++;
      if (total > maxDay) maxDay = total;
      if (total < minDay && total > 0) minDay = total;

      const percentage = Math.min((total / goal) * 100, 100);
      
      if (total >= goal) {
        goalsMet++;
      } else if (total > 0 && total < goal) {
        partial++;
      } else {
        belowGoal++;
      }

      const dateObj = new Date(day.date);
      const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short' }).substring(0, 3);
      
      dailyIntakeForChart.push({
        day: dayLabel,
        total: total,
        percentage: percentage,
        is_today: dateObj.toDateString() === new Date().toDateString(),
        date: day.date
      });
    });

    const chartData = dailyIntakeForChart.slice(-9);
    setDailyIntakeData(chartData);

    setOverviewData({
      goalsMet: goalsMet,
      avgPerDay: daysWithData > 0 ? Math.round(totalIntake / daysWithData) : 0,
      bestDay: maxDay,
      lowestDay: minDay === Infinity ? 0 : minDay,
      successRate: monthData.length > 0 ? Math.round((goalsMet / monthData.length) * 100) : 0,
      totalMonth: totalIntake,
    });

    setGoalStatus({
      goalMet: goalsMet,
      partial: partial,
      belowGoal: belowGoal,
    });
  };

  const getDayStatus = (day) => {
    if (!day || day === "") return "empty";
    
    const dayNumber = parseInt(day);
    
    // Check if this is a future date
    const dateObj = new Date(currentYear, currentMonthIndex, dayNumber);
    const today = new Date();
    if (dateObj > today) return "empty";

    // Check if we have data for this day
    if (!historyData?.daily_breakdown) return "empty";

    const dayData = historyData.daily_breakdown.find(d => {
      const date = new Date(d.date);
      return date.getDate() === dayNumber && 
             date.getMonth() === currentMonthIndex && 
             date.getFullYear() === currentYear;
    });

    if (!dayData || !dayData.total || dayData.total === 0) return "empty";

    const percentage = (dayData.total / 2500) * 100;
    if (percentage >= 100) return "goalMet";
    if (percentage > 0 && percentage < 100) return "partial";
    return "belowGoal";
  };

  const handleBack = () => {
    router.back();
  };

  const handleShare = () => {
  };

  const getBarColor = (percentage, isToday) => {
    if (isToday) return "#0F8EC6";
    if (percentage >= 80) return "#47C58D";
    if (percentage >= 30) return "#FFE27A";
    return "#D6E8F5";
  };

  const getPeriodLabel = (time) => {
    if (!time) return "";
    const hour = parseInt(time.split(":")[0]);
    if (hour < 12) return "Morning";
    if (hour < 17) return "Afternoon";
    return "Evening";
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0F8EC6" />
          <Text style={styles.loadingText}>Loading history...</Text>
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
          <TouchableOpacity style={styles.retryButton} onPress={fetchHistoryData}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F8FA" />
      
      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={22} color="#1F3C32" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Hydration History</Text>
        <View style={styles.headerRight}>
       
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Monthly Overview Card */}
        <LinearGradient
          colors={["#0D7892", "#23A5B8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.overviewCard}
        >
          <Text style={styles.overviewMonth}>
            {currentMonth.toUpperCase() || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }).toUpperCase()} · OVERVIEW
          </Text>

          <View style={styles.topStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{overviewData.goalsMet}</Text>
              <Text style={styles.statLabel}>Goals Met</Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>{overviewData.avgPerDay.toLocaleString()}ml</Text>
              <Text style={styles.statLabel}>Avg / Day</Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>{overviewData.bestDay.toLocaleString()}ml</Text>
              <Text style={styles.statLabel}>Best Day</Text>
            </View>
          </View>

          <View style={styles.bottomStats}>
            <View style={styles.smallCard}>
              <Text style={styles.smallValue}>{overviewData.lowestDay.toLocaleString()}ml</Text>
              <Text style={styles.smallLabel}>Lowest Day</Text>
            </View>

            <View style={styles.smallCard}>
              <Text style={styles.smallValue}>{overviewData.successRate}%</Text>
              <Text style={styles.smallLabel}>Success Rate</Text>
            </View>

            <View style={styles.smallCard}>
              <Text style={styles.smallValue}>{overviewData.totalMonth.toLocaleString()}ml</Text>
              <Text style={styles.smallLabel}>Total Month</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Calendar Section */}
        <View style={styles.calendarCard}>
          <View style={styles.monthRow}>
            <TouchableOpacity style={styles.circleBtn} onPress={handlePrevMonth}>
              <Ionicons name="chevron-back" size={18} color="#66717A" />
            </TouchableOpacity>

            <Text style={styles.monthText}>{currentMonth || new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>

            <TouchableOpacity style={styles.circleBtn} onPress={handleNextMonth}>
              <Ionicons name="chevron-forward" size={18} color="#66717A" />
            </TouchableOpacity>
          </View>

          <View style={styles.weekRow}>
            {["S", "M", "T", "W", "T", "F", "S"].map((d) => (
              <Text key={d} style={styles.weekText}>{d}</Text>
            ))}
          </View>

          {calendarDays.map((week, index) => (
            <View key={index} style={styles.dayRow}>
              {week.map((day, i) => {
                const status = getDayStatus(day);
                return (
                  <View
                    key={i}
                    style={[
                      styles.dayCircle,
                      status === "goalMet" && styles.goalMet,
                      status === "partial" && styles.partial,
                      status === "belowGoal" && styles.belowGoal,
                      status === "empty" && styles.emptyDay,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        (status === "goalMet" || status === "partial" || status === "belowGoal") && {
                          color: "#fff",
                          fontWeight: "700",
                        },
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}

          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#2DB48B" }]} />
              <Text style={styles.legendText}>Goal met ({goalStatus.goalMet})</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#87D7F6" }]} />
              <Text style={styles.legendText}>Partial ({goalStatus.partial})</Text>
            </View>

            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: "#FFD56C" }]} />
              <Text style={styles.legendText}>Below goal ({goalStatus.belowGoal})</Text>
            </View>
          </View>
        </View>

        {/* Stats Cards Section */}
        <View style={styles.statsContainer}>
          <View style={styles.statsCard}>
            <View style={[styles.statsIconBox, { backgroundColor: "#FFF3EB" }]}>
              <MaterialCommunityIcons name="fire" size={22} color="#F97316" />
            </View>
            <Text style={styles.statsNumber}>{streakStats.currentStreak}</Text>
            <Text style={styles.statsTitle}>Current Streak</Text>
          </View>

          <View style={styles.statsCard}>
            <View style={[styles.statsIconBox, { backgroundColor: "#FFF5CC" }]}>
              <Ionicons name="trophy-outline" size={22} color="#D4A017" />
            </View>
            <Text style={styles.statsNumber}>{streakStats.longestStreak}</Text>
            <Text style={styles.statsTitle}>Longest Streak</Text>
          </View>

          <View style={styles.statsCard}>
            <View style={[styles.statsIconBox, { backgroundColor: "#DDF7EE" }]}>
              <Ionicons name="calendar-outline" size={22} color="#22A86A" />
            </View>
            <Text style={styles.statsNumber}>{streakStats.daysOnTrack}</Text>
            <Text style={styles.statsTitle}>Days on Track</Text>
          </View>
        </View>

        {/* Daily Intake Chart Section */}
        <View style={styles.chartCard}>
          <Text style={styles.sectionTitle}>DAILY INTAKE</Text>

          <View style={styles.chart}>
            {dailyIntakeData.length > 0 ? (
              dailyIntakeData.map((item, index) => {
                const percentage = Math.min(item.percentage || 0, 100);
                const barHeight = Math.max((percentage / 100) * 80, 4);
                const isToday = item.is_today || false;
                const color = getBarColor(percentage, isToday);

                return (
                  <View key={index} style={styles.barWrapper}>
                    <Text style={styles.barValue}>{item.total > 0 ? `${Math.round(item.total/1000)}k` : ''}</Text>
                    <View
                      style={[
                        styles.bar,
                        {
                          height: barHeight,
                          backgroundColor: color,
                        },
                      ]}
                    />
                    <Text style={styles.day}>{item.day}</Text>
                  </View>
                );
              })
            ) : (
              <Text style={styles.noDataText}>No data available for this month</Text>
            )}
          </View>

          <View style={styles.goalRow}>
            <Text style={styles.goalText}>Goal: 2,500 ml</Text>
            <View style={styles.dots}>
              <View style={[styles.dot, { backgroundColor: "#47C58D" }]} />
              <View style={[styles.dot, { backgroundColor: "#FFE27A" }]} />
              <View style={[styles.dot, { backgroundColor: "#0F8EC6" }]} />
            </View>
          </View>
        </View>

        {/* Recent History Section */}
        <Text style={styles.historyTitle}>RECENT LOGS</Text>

        {recentLogs.length > 0 ? (
          recentLogs.map((log, index) => (
            <View key={log.id || index} style={styles.logCard}>
              <View style={styles.logIconContainer}>
                <Ionicons name="water-outline" size={18} color="#00A6E7" />
              </View>

              <View style={styles.logContent}>
                <Text style={styles.logAmount}>
                  {log.amount_ml} ml · {log.source || "Glass"}
                </Text>
                <Text style={styles.logTime}>{log.time || log.date_display || ""}</Text>
              </View>

              <Text style={styles.logPeriod}>{log.period || "Morning"}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyLogContainer}>
            <Text style={styles.emptyLogText}>No recent logs</Text>
            <Text style={styles.emptyLogSubText}>Start tracking your water intake!</Text>
          </View>
        )}
      </ScrollView>
      
      <BottomNavigator />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F8FA",
            paddingVertical: height * 0.030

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
    marginBottom: 12,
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

  noDataText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
    width: '100%',
    paddingVertical: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 50,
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
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F5F2",
    justifyContent: "center",
    alignItems: "center",
  },

  scrollContent: {
    paddingBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  overviewCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 18,
    elevation: 6,
    shadowColor: "#0D7892",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },

  overviewMonth: {
    color: "#D7F5FF",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 18,
  },

  topStats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  statItem: {
    flex: 1,
    alignItems: "center",
  },

  statValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },

  statLabel: {
    color: "#D7F5FF",
    fontSize: 11,
    marginTop: 4,
  },

  verticalDivider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255,255,255,0.25)",
  },

  bottomStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },

  smallCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 14,
    paddingVertical: 12,
    marginHorizontal: 3,
    alignItems: "center",
  },

  smallValue: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  smallLabel: {
    color: "#D7F5FF",
    fontSize: 10,
    marginTop: 2,
  },

  calendarCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  monthRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },

  circleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F3F6F8",
    justifyContent: "center",
    alignItems: "center",
  },

  monthText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#24323D",
  },

  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  weekText: {
    width: 36,
    textAlign: "center",
    fontSize: 12,
    color: "#A4ABB0",
    fontWeight: "600",
  },

  dayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },

  dayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },

  goalMet: {
    backgroundColor: "#2DB48B",
  },

  partial: {
    backgroundColor: "#87D7F6",
  },

  belowGoal: {
    backgroundColor: "#FFD56C",
  },

  emptyDay: {
    backgroundColor: "transparent",
  },

  dayText: {
    fontSize: 13,
    color: "#44525A",
  },

  legend: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-around",
    flexWrap: "wrap",
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },

  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },

  legendText: {
    fontSize: 11,
    color: "#7D8A92",
  },

  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },

  statsCard: {
    width: "31%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  statsIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  statsNumber: {
    fontSize: 28,
    fontWeight: "700",
    color: "#183B35",
  },

  statsTitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#9AA3A7",
    fontWeight: "500",
    textAlign: "center",
  },

  chartCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 18,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7B8794",
    marginBottom: 12,
    letterSpacing: 0.5,
  },

  chart: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 100,
  },

  barWrapper: {
    alignItems: "center",
    flex: 1,
  },

  bar: {
    width: 18,
    borderRadius: 5,
    minHeight: 4,
  },

  barValue: {
    fontSize: 9,
    color: "#999",
    marginBottom: 2,
  },

  day: {
    marginTop: 6,
    color: "#999",
    fontSize: 11,
    fontWeight: "500",
  },

  goalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 14,
    alignItems: "center",
  },

  goalText: {
    color: "#888",
    fontSize: 12,
    fontWeight: "500",
  },

  dots: {
    flexDirection: "row",
  },

  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginLeft: 6,
  },

  historyTitle: {
    color: "#9C9C9C",
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 15,
    fontSize: 13,
  },

  logCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 3,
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

  logContent: {
    flex: 1,
  },

  logAmount: {
    fontWeight: "700",
    color: "#24333B",
    fontSize: 15,
  },

  logTime: {
    color: "#8A959E",
    marginTop: 3,
    fontSize: 12,
  },

  logPeriod: {
    color: "#9AA3A8",
    fontSize: 12,
    fontWeight: "500",
  },
});