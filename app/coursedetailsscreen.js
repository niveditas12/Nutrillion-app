import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const CourseDetailsScreen = () => {
    const router = useRouter();
    const [scrollY, setScrollY] = useState(0);
    const [expandedModule, setExpandedModule] = useState(0); // 0 = module 1 expanded, 1 = module 2 collapsed

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    const toggleModule = (index) => {
        if (expandedModule === index) {
            setExpandedModule(null);
        } else {
            setExpandedModule(index);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Header Image with Back Button - Fixed at top */}
            <View style={styles.headerContainer}>
                <Image
                    source={require("../assets/images/login.png")}
                    style={styles.headerImage}
                />
                <View style={[styles.topIcons, scrollY > 50 && styles.topIconsShadow]}>
                    <TouchableOpacity
                        style={styles.iconCircle}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={18} color="#111" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconCircle}>
                        <Ionicons name="share-social-outline" size={18} color="#111" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                onScroll={handleScroll}
                scrollEventThrottle={16}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.card}>
                    <Text style={styles.badge}>BESTSELLER</Text>

                    <Text style={styles.title}>
                        Weight Management & Diet Planning Certification
                    </Text>
                    <Text style={styles.meta}>
                        ⭐ 4.8 (2.1k reviews)   👥 12.5k Students
                    </Text>

                    <Text style={styles.meta}>⏱ 4h 30m Total</Text>
                    
                    <View style={styles.tabs}>
                        <Text style={styles.activeTab}>Overview</Text>
                        <Text style={styles.tab}>Curriculum (24)</Text>
                        <Text style={styles.tab}>Reviews</Text>
                    </View>
                    
                    <Text style={styles.sectionTitle}>About This Course</Text>
                    <Text style={styles.desc}>
                        Master the science of weight management and clinical diet planning.
                        This comprehensive certification course is designed for health
                        enthusiasts and aspiring nutritionists to understand macronutrients,
                        calorie tracking, and sustainable diet strategies.
                    </Text>
                    
                    <Text style={styles.sectionTitle}>What You'll Learn</Text>

                    {[
                        "Create personalized diet plans",
                        "Understand BMR and TDEE calculations",
                        "Manage weight plateaus effectively",
                        "Earn an accredited certificate",
                    ].map((item, index) => (
                        <View key={index} style={styles.learnItem}>
                            <View style={styles.checkCircle}>
                                <Ionicons name="checkmark" size={14} color="#18B58A" />
                            </View>
                            <Text style={styles.learnText}>{item}</Text>
                        </View>
                    ))}

                    <Text style={styles.sectionTitle}>Instructor</Text>

                    <View style={styles.instructorCard}>
                        <Image
                            source={require("../assets/images/login.png")}
                            style={styles.instructorImg}
                        />

                        <View style={{ flex: 1 }}>
                            <Text style={styles.instructorName}>Dr. Priya Desai</Text>
                            <Text style={styles.instructorRole}>
                                Clinical Nutritionist & Dietitian
                            </Text>

                            <View style={styles.instructorStats}>
                                <Text style={styles.stat}>⭐ 4.9 Rating</Text>
                                <Text style={styles.stat}>👥 15 Courses</Text>
                            </View>
                        </View>
                    </View>
                    
                    {/* CURRICULUM */}
                    <Text style={styles.sectionTitle}>Course Curriculum</Text>

                    {/* Module 1 - Expanded */}
                    <View style={styles.moduleCard}>
                        <TouchableOpacity 
                            style={styles.moduleHeader} 
                            onPress={() => toggleModule(0)}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.moduleTitle}>
                                    Module 1: Fundamentals of Nutrition
                                </Text>
                                <Text style={styles.moduleSub}>
                                    4 Lessons • 45 mins
                                </Text>
                            </View>
                            <Ionicons 
                                name={expandedModule === 0 ? "chevron-up" : "chevron-down"} 
                                size={18} 
                                color="#555" 
                            />
                        </TouchableOpacity>

                        {expandedModule === 0 && (
                            <>
                                {/* Lessons */}
                                <View style={styles.lessonItem}>
                                    <Ionicons name="play-circle" size={20} color="#18B58A" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Introduction to Macronutrients
                                        </Text>
                                        <Text style={styles.lessonMeta}>Video • 12:30</Text>
                                    </View>
                                    <Text style={styles.preview}>Preview</Text>
                                </View>

                                <View style={styles.lessonItem}>
                                    <Ionicons name="play-circle" size={20} color="#18B58A" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Understanding Micronutrients
                                        </Text>
                                        <Text style={styles.lessonMeta}>Video • 15:00</Text>
                                    </View>
                                </View>

                                <View style={styles.lessonItem}>
                                    <Ionicons name="document-text" size={20} color="#999" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Daily Recommended Intake Guide
                                        </Text>
                                        <Text style={styles.lessonMeta}>Reading • 5 mins</Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </View>

                    {/* Module 2 - Collapsible */}
                    <View style={styles.moduleCard}>
                        <TouchableOpacity 
                            style={styles.moduleHeader} 
                            onPress={() => toggleModule(1)}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.moduleTitle}>
                                    Module 2: Energy Balance & BMR
                                </Text>
                                <Text style={styles.moduleSub}>
                                    5 Lessons • 1h 10m
                                </Text>
                            </View>
                            <Ionicons 
                                name={expandedModule === 1 ? "chevron-up" : "chevron-down"} 
                                size={18} 
                                color="#555" 
                            />
                        </TouchableOpacity>

                        {expandedModule === 1 && (
                            <>
                                <View style={styles.lessonItem}>
                                    <Ionicons name="play-circle" size={20} color="#18B58A" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Understanding BMR Basics
                                        </Text>
                                        <Text style={styles.lessonMeta}>Video • 15:00</Text>
                                    </View>
                                </View>

                                <View style={styles.lessonItem}>
                                    <Ionicons name="play-circle" size={20} color="#18B58A" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            TDEE Calculation Methods
                                        </Text>
                                        <Text style={styles.lessonMeta}>Video • 20:00</Text>
                                    </View>
                                </View>

                                <View style={styles.lessonItem}>
                                    <Ionicons name="document-text" size={20} color="#999" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Energy Balance Worksheet
                                        </Text>
                                        <Text style={styles.lessonMeta}>Reading • 10 mins</Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </View>

                    {/* Module 3 */}
                    <View style={styles.moduleCard}>
                        <TouchableOpacity 
                            style={styles.moduleHeader} 
                            onPress={() => toggleModule(2)}
                            activeOpacity={0.7}
                        >
                            <View>
                                <Text style={styles.moduleTitle}>
                                    Module 3: Diet Planning Strategies
                                </Text>
                                <Text style={styles.moduleSub}>
                                    6 Lessons • 1h 30m
                                </Text>
                            </View>
                            <Ionicons 
                                name={expandedModule === 2 ? "chevron-up" : "chevron-down"} 
                                size={18} 
                                color="#555" 
                            />
                        </TouchableOpacity>

                        {expandedModule === 2 && (
                            <>
                                <View style={styles.lessonItem}>
                                    <Ionicons name="play-circle" size={20} color="#18B58A" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.lessonTitle}>
                                            Creating Personalized Meal Plans
                                        </Text>
                                        <Text style={styles.lessonMeta}>Video • 25:00</Text>
                                    </View>
                                </View>
                            </>
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Bar - Fixed at bottom */}
            <View style={styles.bottomBar}>
                <Text style={styles.price}>₹1,499</Text>
                <TouchableOpacity 
                    style={styles.enrollBtnFixed}
                    onPress={() => router.push('/courseplayerscreen')}
                >
                    <Text style={styles.enrollTextFixed}>Enroll Now</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFF",
    },
    headerContainer: {
        position: "relative",
    },
    headerImage: {
        width: "100%",
        height: 220,
    },
    topIcons: {
        position: "absolute",
        top: 60,
        left: 20,
        right: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    topIconsShadow: {
        // Optional: Add shadow effect when scrolling
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#FFF",
        alignItems: "center",
        justifyContent: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100, // Space for bottom bar
    },
    card: {
        backgroundColor: "#FFF",
        padding: 20,
        paddingBottom: 30,
    },
    badge: {
        backgroundColor: "#0ca678",
        color: "#FFF",
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 6,
        fontSize: 12,
        fontWeight: "700",
        marginBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: "700",
        color: "#111",
        marginBottom: 8,
    },
    meta: {
        fontSize: 12,
        color: "#777",
        marginBottom: 8,
    },
    tabs: {
        flexDirection: "row",
        gap: 20,
        marginTop: 16,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    activeTab: {
        color: "#18B58A",
        fontWeight: "600",
        borderBottomWidth: 2,
        borderBottomColor: "#18B58A",
        paddingBottom: 8,
    },
    tab: {
        color: "#777",
        fontWeight: "500",
        paddingBottom: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginTop: 16,
        marginBottom: 8,
    },
    desc: {
        fontSize: 14,
        color: "#666",
        lineHeight: 18,
    },
    learnItem: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    checkCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        backgroundColor: "#EAF7F2",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 10,
    },
    learnText: {
        fontSize: 13,
        color: "#333",
    },
    // Instructor
    instructorCard: {
        flexDirection: "row",
        backgroundColor: "#FFF",
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#EEE",
        alignItems: "center",
    },
    instructorImg: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 10,
    },
    instructorName: {
        fontSize: 15,
        fontWeight: "700",
    },
    instructorRole: {
        fontSize: 13,
        color: "#777",
        marginTop: 4,
    },
    instructorStats: {
        flexDirection: "row",
        gap: 10,
        marginTop: 4,
    },
    stat: {
        fontSize: 12,
        color: "#777",
    },
    // Curriculum
    moduleCard: {
        backgroundColor: "#F9F9F9",
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
    },
    moduleHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    moduleTitle: {
        fontSize: 16,
        fontWeight: "600",
    },
    moduleSub: {
        fontSize: 12,
        color: "#777",
    },
    lessonItem: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 12,
        gap: 10,
    },
    lessonTitle: {
        fontSize: 14,
        fontWeight: "500",
    },
    lessonMeta: {
        fontSize: 12,
        color: "#777",
    },
    preview: {
        fontSize: 12,
        color: "#18B58A",
        fontWeight: "600",
    },
    // Bottom Bar - Fixed at bottom
    bottomBar: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: "#FFF",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: "#EEE",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 5,
    },
    price: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
    },
    enrollBtnFixed: {
        backgroundColor: "#0ca678",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    enrollTextFixed: {
        color: "#FFF",
        fontWeight: "600",
        fontSize: 14,
    },
});

export default CourseDetailsScreen;