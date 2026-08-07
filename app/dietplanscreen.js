import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    FlatList,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { getDietPlanDashboard } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";

const { width, height } = Dimensions.get('window');
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight(); 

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
    return 60; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};

const DietPlan = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dietData, setDietData] = useState(null);
    const [currentDayIndex, setCurrentDayIndex] = useState(0);
    const [meals, setMeals] = useState([]);
    const [days, setDays] = useState([]);
    const flatListRef = useRef(null);

    useEffect(() => {
        fetchDietPlan();
    }, []);

    const fetchDietPlan = async () => {
        try {
            setLoading(true);
            const response = await getDietPlanDashboard();
            if (response && response.status === true) {
                setDietData(response.data);
                setError(null);
                if (response.data?.all_days) {
                    const formattedDays = response.data.all_days.map((day, index) => ({
                        day: day.title || `Day ${day.day_number || index + 1}`,
                        date: day.day_number || index + 1,
                        active: index === 0,
                        dayNumber: day.day_number || index + 1
                    }));
                    setDays(formattedDays);
                }

                if (response.data?.current_day?.meals) {
                    const formattedMeals = response.data.current_day.meals.map((meal, index) => {
                        // Get first item or use meal data
                        const firstItem = meal.items?.[0] || {};
                        return {
                            id: meal.id || `${meal.category}-${index}`,
                            title: meal.category || "Meal",
                            time: meal.meal_time || getMealTime(meal.category),
                            kcal: `${firstItem.calories || 0} kcal`,
                            items: meal.items?.map(item => item.name) || [firstItem.name || "Meal"],
                            icon: getMealIcon(meal.category),
                            done: false,
                            category: meal.category,
                            description: firstItem.description || "",
                            calories: firstItem.calories || 0,
                            protein: firstItem.protein || 0,
                            carbs: firstItem.carbs || 0,
                            fat: firstItem.fat || 0,
                            image_url: firstItem.image_url,
                            recipe_items: firstItem.recipe_items || [],
                            uniqueKey: `${meal.category}-${index}-${Date.now()}`
                        };
                    });
                    setMeals(formattedMeals);
                }
            } else {
                setError(response?.message || "Failed to fetch diet plan");
            }
        } catch (err) {
            console.error("Error fetching diet plan:", err);
            setError(err.message || "Failed to fetch diet plan");
        } finally {
            setLoading(false);
        }
    };

    const getMealTime = (category) => {
        const times = {
            'Breakfast': '8:00 AM',
            'Lunch': '1:30 PM',
            'Evening Snack': '4:30 PM',
            'Dinner': '7:30 PM',
            'Snack': '10:30 AM'
        };
        return times[category] || '12:00 PM';
    };

    const getMealIcon = (category) => {
        const icons = {
            'Breakfast': 'cafe-outline',
            'Lunch': 'restaurant-outline',
            'Evening Snack': 'nutrition-outline',
            'Dinner': 'moon-outline',
            'Snack': 'nutrition-outline'
        };
        return icons[category] || 'fast-food-outline';
    };

    const handleDaySelect = (index) => {
        setCurrentDayIndex(index);
        updateMealsForDay(index);
        updateDaysActive(index);
        flatListRef.current?.scrollToIndex({
            index: index,
            animated: true,
            viewPosition: 0.5
        });
    };

    const updateMealsForDay = (index) => {
        const dayData = dietData?.all_days?.[index];
        if (dayData?.meals) {
            const formattedMeals = dayData.meals.map((meal, idx) => {
                const firstItem = meal.items?.[0] || {};
                return {
                    id: meal.id || `${meal.category}-${idx}`,
                    title: meal.category || "Meal",
                    time: meal.meal_time || getMealTime(meal.category),
                    kcal: `${firstItem.calories || 0} kcal`,
                    items: meal.items?.map(item => item.name) || [firstItem.name || "Meal"],
                    icon: getMealIcon(meal.category),
                    done: false,
                    category: meal.category,
                    description: firstItem.description || "",
                    calories: firstItem.calories || 0,
                    protein: firstItem.protein || 0,
                    carbs: firstItem.carbs || 0,
                    fat: firstItem.fat || 0,
                    image_url: firstItem.image_url,
                    recipe_items: firstItem.recipe_items || [],
                    uniqueKey: `${meal.category}-${idx}-${Date.now()}`
                };
            });
            setMeals(formattedMeals);
        }
    };

    const updateDaysActive = (index) => {
        setDays(days.map((day, i) => ({
            ...day,
            active: i === index
        })));
    };

    const formatDate = (dateString) => {
        if (!dateString) return "Today";
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
    };

    const getWeeklyAdherence = () => {
        const adherence = dietData?.plan_info?.weekly_adherence;
        if (typeof adherence === 'object' && adherence !== null) {
            if (adherence.value !== undefined) return adherence.value;
            const values = Object.values(adherence);
            if (values.length > 0 && typeof values[0] === 'number') {
                return values[0];
            }
            return 85;
        }
        if (typeof adherence === 'number') return adherence;
        return 85;
    };

    const renderDayItem = ({ item, index }) => (
        <TouchableOpacity
            style={[
                styles.dayBox,
                item.active && styles.activeDay
            ]}
            onPress={() => handleDaySelect(index)}
        >
            <Text
                style={[
                    styles.dayText,
                    item.active && { color: "#fff" }
                ]}
            >
                {item.day}
            </Text>
            <Text
                style={[
                    styles.date,
                    item.active && { color: "#fff" }
                ]}
            >
                {item.date}
            </Text>
        </TouchableOpacity>
    );

    if (loading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#58b96b" />
                    <Text style={styles.loadingText}>Loading your diet plan...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle-outline" size={48} color="#ef4444" />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity 
                        onPress={fetchDietPlan}
                        style={styles.retryButton}
                    >
                        <Text style={styles.retryButtonText}>Try Again</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    if (!dietData) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.emptyContainer}>
                    <Ionicons name="restaurant-outline" size={48} color="#98a19b" />
                    <Text style={styles.emptyText}>No active diet plan found.</Text>
                </View>
            </SafeAreaView>
        );
    }

    const weeklyAdherence = getWeeklyAdherence();

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Diet Plan</Text>
                    <View style={{ width: 34 }} />
                </View>

                <ScrollView
                    style={styles.scrollView}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    <View style={styles.activeCard}>
                        <View>
                            <Text style={styles.activeText}>ACTIVE PLAN</Text>
                            <Text style={styles.weight}>
                                {dietData?.plan_info?.name || "Diet Plan"}
                            </Text>
                            <Text style={styles.planDate}>
                                Started: {formatDate(dietData?.plan_info?.started_date)}
                            </Text>
                        </View>

                        <View style={styles.weekBox}>
                            <Text style={styles.week}>
                                Week {dietData?.plan_info?.current_week || 0} of {dietData?.plan_info?.total_weeks || 1}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.progressCard}>
                        <View style={styles.row}>
                            <Text style={styles.title}>Weekly Adherence</Text>
                            <Text style={styles.green}>{weeklyAdherence}%</Text>
                        </View>

                        <View style={styles.line}>
                            <View style={[styles.progress, { width: `${weeklyAdherence}%` }]} />
                        </View>

                        <Text style={styles.small}>
                            Great job! You are staying on track this week
                        </Text>
                    </View>

                    <View style={styles.targetCard}>
                        <Text style={styles.targetTitle}>Daily Target</Text>
                        <View style={styles.targetGrid}>
                            <View style={styles.targetItem}>
                                <Text style={styles.targetLabel}>Calories</Text>
                                <Text style={styles.targetValue}>
                                    {dietData?.daily_target?.calories || 0} kcal
                                </Text>
                            </View>
                            <View style={styles.targetItem}>
                                <Text style={styles.targetLabel}>Protein</Text>
                                <Text style={styles.targetValue}>
                                    {dietData?.daily_target?.protein || 0}g
                                </Text>
                            </View>
                            <View style={styles.targetItem}>
                                <Text style={styles.targetLabel}>Carbs</Text>
                                <Text style={styles.targetValue}>
                                    {dietData?.daily_target?.carbs || 0}g
                                </Text>
                            </View>
                            <View style={styles.targetItem}>
                                <Text style={styles.targetLabel}>Fats</Text>
                                <Text style={styles.targetValue}>
                                    {dietData?.daily_target?.fats || 0}g
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.daysContainer}>
                        <FlatList
                            ref={flatListRef}
                            data={days}
                            renderItem={renderDayItem}
                            keyExtractor={(item, index) => `day-${index}`}
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.daysList}
                            getItemLayout={(data, index) => ({
                                length: 65,
                                offset: 65 * index,
                                index,
                            })}
                            initialScrollIndex={0}
                        />
                    </View>

                    <View style={styles.currentDayContainer}>
                        <Text style={styles.section}>
                            {days[currentDayIndex]?.day || `Day ${currentDayIndex + 1}`} - Meals
                        </Text>
                        {days.length > 1 && (
                            <Text style={styles.dayCount}>
                                {currentDayIndex + 1} of {days.length}
                            </Text>
                        )}
                    </View>

                    {meals.length > 0 ? (
                        meals.map((meal, index) => (
                            <View key={meal.uniqueKey || index} style={styles.mealCard}>
                                <View style={styles.mealTop}>
                                    <View style={styles.iconBox}>
                                        <Ionicons
                                            name={meal.icon}
                                            size={20}
                                            color="#58b96b"
                                        />
                                    </View>

                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={styles.mealTitle}>
                                            {meal.title}
                                        </Text>
                                        <Text style={styles.time}>
                                            {meal.kcal} • {meal.time}
                                        </Text>
                                    </View>

                                    <View 
                                        style={[
                                            styles.check,
                                            meal.done && styles.checked
                                        ]}
                                    >
                                        {meal.done && (
                                            <Ionicons
                                                name="checkmark"
                                                size={14}
                                                color="#fff"
                                            />
                                        )}
                                    </View>
                                </View>

                                {meal.items.map((item, i) => (
                                    <View key={i} style={styles.foodRow}>
                                        <Text style={styles.food}>
                                            {item}
                                        </Text>
                                        <Text style={styles.qty}>
                                            {meal.recipe_items?.[i]?.quantity || "1"} {meal.recipe_items?.[i]?.unit || "serving"}
                                        </Text>
                                    </View>
                                ))}

                                <View style={styles.nutritionRow}>
                                    <View style={styles.nutritionItem}>
                                        <Text style={styles.nutritionLabel}>Protein</Text>
                                        <Text style={styles.nutritionValue}>{meal.protein}g</Text>
                                    </View>
                                    <View style={styles.nutritionItem}>
                                        <Text style={styles.nutritionLabel}>Carbs</Text>
                                        <Text style={styles.nutritionValue}>{meal.carbs}g</Text>
                                    </View>
                                    <View style={styles.nutritionItem}>
                                        <Text style={styles.nutritionLabel}>Fat</Text>
                                        <Text style={styles.nutritionValue}>{meal.fat}g</Text>
                                    </View>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={styles.emptyMeals}>
                            <Text style={styles.emptyMealsText}>No meals found for this day.</Text>
                        </View>
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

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
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    loadingText: {
        marginTop: 12,
        fontSize: 16,
        color: "#666",
    },
    errorContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    errorText: {
        marginTop: 12,
        fontSize: 16,
        color: "#ef4444",
        textAlign: "center",
    },
    retryButton: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: "#58b96b",
        borderRadius: 8,
    },
    retryButtonText: {
        color: "#fff",
        fontSize: 14,
        fontWeight: "600",
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 16,
        color: "#98a19b",
        textAlign: "center",
    },
  fixedHeader: {
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0, 
        zIndex: 10, 
        paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: 20,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#ffff",
        borderBottomColor: "#F0F0F0",
    },
    
    scrollContent: {
        paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: 16,
        paddingBottom: 55,
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: "700",
        color: "#111"
    },
    scrollView: {
        flex: 1,
        backgroundColor: "#ffff",
    },
   
    activeCard: {
        backgroundColor: "#58b96b",
        borderRadius: 10,
        padding: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 14,
    },
    activeText: {
        color: "#d9ffe3",
        fontSize: 10,
        fontWeight: "600",
        letterSpacing: 1,
    },
    weight: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
        marginTop: 5
    },
    planDate: {
        color: "#d9ffe3",
        fontSize: 11,
        marginTop: 4,
    },
    weekBox: {
        backgroundColor: "#fff",
        borderRadius: 8,
        paddingVertical: 8,
        paddingHorizontal: 12,
        justifyContent: "center",
        alignItems: "center",
    },
    week: {
        fontSize: 11,
        color: "#444",
        fontWeight: "600",
        textAlign: "center",
    },
    progressCard: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        marginBottom: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between"
    },
    title: {
        fontWeight: "600",
        fontSize: 14,
    },
    green: {
        color: "#58b96b",
        fontWeight: "700",
        fontSize: 14,
    },
    line: {
        height: 5,
        backgroundColor: "#eee",
        borderRadius: 10,
        marginVertical: 12
    },
    progress: {
        height: 5,
        backgroundColor: "#58b96b",
        borderRadius: 10
    },
    small: {
        fontSize: 11,
        color: "#999"
    },
    targetCard: {
        backgroundColor: "#fff",
        padding: 16,
        borderRadius: 12,
        marginBottom: 14,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    targetTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginBottom: 12,
    },
    targetGrid: {
        flexDirection: "row",
        justifyContent: "space-between",
        flexWrap: "wrap",
    },
    targetItem: {
        flex: 1,
        minWidth: "45%",
        marginBottom: 8,
    },
    targetLabel: {
        fontSize: 11,
        color: "#98a19b",
    },
    targetValue: {
        fontSize: 16,
        fontWeight: "700",
        color: "#24312d",
        marginTop: 2,
    },
    daysContainer: {
        marginBottom: 12,
        marginTop: 4,
    },
    daysList: {
        paddingHorizontal: 4,
    },
    dayBox: {
        width: 70,
        height: 70,
        backgroundColor: "#fff",
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    activeDay: {
        backgroundColor: "#58b96b"
    },
    dayText: {
        fontSize: 11,
        color: "#666",
        fontWeight: "500",
    },
    date: {
        fontWeight: "700",
        marginTop: 4,
        fontSize: 16,
        color: "#111",
    },
    currentDayContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
        marginTop: 4,
    },
    section: {
        fontSize: 16,
        fontWeight: "700",
        color: "#24312d",
    },
    dayCount: {
        fontSize: 12,
        color: "#98a19b",
        fontWeight: "500",
    },
    mealCard: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 14,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    mealTop: {
        flexDirection: "row",
        alignItems: "center"
    },
    iconBox: {
        width: 38,
        height: 38,
        borderRadius: 10,
        backgroundColor: "#eefaf1",
        alignItems: "center",
        justifyContent: "center"
        
    },
    mealTitle: {
        fontWeight: "600",
        fontSize: 15,
        color: "#24312d",
    },
    time: {
        fontSize: 11,
        color: "#999",
        marginTop: 2,
    },
    check: {
        width: 18,
        height: 18,
        borderRadius: 9,
        borderWidth: 1,
        borderColor: "#ddd",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 8,
    },
    checked: {
        backgroundColor: "#58b96b",
        borderColor: "#58b96b"
    },
    foodRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 8,
        paddingLeft: 50
    },
    food: {
        fontSize: 12,
        color: "#555",
        flex: 1,
    },
    qty: {
        fontSize: 11,
        color: "#aaa",
        marginLeft: 8,
    },
    nutritionRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#f0f0f0",
        paddingLeft: 50,

    },
    nutritionItem: {
        alignItems: "center",
    },
    nutritionLabel: {
        fontSize: 10,
        color: "#98a19b",
    },
    nutritionValue: {
        fontSize: 13,
        fontWeight: "600",
        color: "#24312d",
        marginTop: 2,
    },
    emptyMeals: {
        paddingVertical: 40,
        alignItems: "center",
    },
    emptyMealsText: {
        fontSize: 14,
        color: "#98a19b",
    }
});

export default DietPlan;