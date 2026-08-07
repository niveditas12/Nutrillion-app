import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import BottomNavigator from "../components/BottomNavigator";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();  

const AcademyScreen = () => {
    const router = useRouter();
    const [scrollY, setScrollY] = useState(0);

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={[styles.fixedHeader, scrollY > 50 && styles.fixedHeaderShadow]}>
                    <View style={styles.headerRow}>
                        <View>
                            <Text style={styles.greeting}>Good Morning, Sarah</Text>
                        </View>

                        <View style={styles.bell}>
                            <Ionicons name="notifications-outline" size={20} color="#111" />
                        </View>
                    </View>

                    <View style={styles.searchBox}>
                        <Ionicons name="search-outline" size={18} color="#777" />
                        <TextInput
                            placeholder="Search courses, topics, instructors..."
                            placeholderTextColor="#999"
                            style={styles.input}
                        />
                    </View>
                </View>

                {/* Scrollable Content */}
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                >
                    <Text style={styles.sectionTitle}>Continue Learning</Text>

                    <View style={styles.continueCard}>
                        <Image
                            source={require("../assets/images/Android.png")}
                            style={styles.courseImg}
                        />

                        <View style={{ flex: 1 }}>
                            <Text style={styles.courseTitle}>
                                Foundations of Clinical Nutrition
                            </Text>
                            <Text style={styles.lessonText}>
                                Lesson 4: Macronutrients
                            </Text>

                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: "65%" }]} />
                            </View>

                            <Text style={styles.progressText}>65% Completed</Text>
                        </View>

                        <TouchableOpacity style={styles.playBtn}>
                            <Ionicons name="play" size={16} color="#FFF" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.rowBetween}>
                        <Text style={styles.sectionTitle}>Featured Courses</Text>
                        <Text style={styles.seeAll}>See All</Text>
                    </View>

                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
                        <View style={styles.courseCard}>
                            <Image
                                source={require("../assets/images/Android.png")}
                                style={styles.cardImg}
                            />

                            <Text style={styles.cardTitle}>
                                Weight Management & Diet Planning Certification
                            </Text>

                            <Text style={styles.cardMeta}>⏱ 4h 30m   ⭐ 4.8 (2.1k)</Text>

                            <Text style={styles.instructor}>Dr. Priya Desai</Text>

                            <TouchableOpacity
                                style={styles.enrollBtn}
                                onPress={() => router.push('/coursedetailsscreen')}
                            >
                                <Text style={styles.enrollText}>Enroll Now - ₹1,499</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.courseCard}>
                            <Image
                                source={require("../assets/images/Android.png")}
                                style={styles.cardImg}
                            />

                            <Text style={styles.cardTitle}>
                                Holistic Wellness & Lifestyle Modification
                            </Text>

                            <Text style={styles.cardMeta}>⏱ 3h 15m   ⭐ 4.6</Text>

                            <Text style={styles.instructor}>Arjun Kumar</Text>

                            <TouchableOpacity
                                style={styles.enrollBtn}
                                onPress={() => router.push('/coursedetailsscreen')}
                            >
                                <Text style={styles.enrollText}>Enroll Now</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </ScrollView>

                <BottomNavigator />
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
    },
    fixedHeader: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        backgroundColor: "#FFF",
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingBottom: 12, // Same as HomeScreen
        borderBottomWidth: 0,
        borderBottomColor: 'transparent',
          paddingTop: STATUSBAR_HEIGHT + 8,  // ✅ Dynamic
  height: HEADER_HEIGHT, 
    },
    fixedHeaderShadow: {
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 5,
    },
    headerRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    greeting: {
        fontSize: 22,
        color: "#050404",
        fontWeight: "700",

    },

    bell: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: "#EAF7F2",
        alignItems: "center",
        justifyContent: "center",
    },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EAF7F2",
        padding: 8, 
        borderRadius: 12,
        marginTop: 12,
    },
    input: {
        marginLeft: 8,
        flex: 1,
        fontSize: 14,
    },
    scrollContent: {
        paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 30,
      paddingTop: SCROLL_TOP_PADDING,    // ✅ Dynamic

    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginVertical: 10,
        color: "#111",
    },
    continueCard: {
        flexDirection: "row",
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 12,
        alignItems: "center",
        marginBottom: 20,
        borderWidth: 1,
        borderColor: "#F0F0F0",
    },
    courseImg: {
        width: 70,
        height: 70,
        borderRadius: 10,
        marginRight: 10,
    },
    courseTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#111",
    },
    lessonText: {
        fontSize: 13,
        color: "#777",
        marginVertical: 4,
    },
    progressBar: {
        height: 6,
        backgroundColor: "#EEE",
        borderRadius: 6,
        overflow: "hidden",
        width: "100%",
        marginTop: 8,

    },
    progressFill: {
        height: "100%",
        backgroundColor: "#0ca678",
    },
    progressText: {
        fontSize: 11,
        color: "#0ca678",
        marginTop: 8,
    },
    playBtn: {
        backgroundColor: "#0ca678",
        padding: 10,
        borderRadius: 20,
        marginLeft: 8,
    },
    rowBetween: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 15,
    },
    seeAll: {
        color: "#0ca678",
        fontSize: 13,
        fontWeight: "600",
    },
    horizontalScroll: {
        marginTop: 10,
    },
    courseCard: {
        width: 200,
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 12,
        marginRight: 12,
        borderWidth: 1,
        borderColor: "#F0F0F0",
    },
    cardImg: {
        width: "100%",
        height: 100,
        borderRadius: 10,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginTop: 18,
        color: "#111",
    },
    cardMeta: {
        fontSize: 11,
        color: "#777",
        marginVertical: 4,
        marginTop: 12,

    },
    instructor: {
        fontSize: 12,
        color: "#444",
        fontWeight: "500",
        marginTop: 8,

    },
    enrollBtn: {
        backgroundColor: "#0ca678",
        padding: 15,
        borderRadius: 8,
        marginTop: 15,
    },
    enrollText: {
        color: "#FFF",
        fontSize: 14,
        textAlign: "center",
        fontWeight: "600",
    },
});

export default AcademyScreen;