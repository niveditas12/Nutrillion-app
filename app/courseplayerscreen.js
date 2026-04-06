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

const CoursePlayerScreen = () => {
    const router = useRouter();
    const [scrollY, setScrollY] = useState(0);

    const handleScroll = (event) => {
        setScrollY(event.nativeEvent.contentOffset.y);
    };

    return (
        <SafeAreaView style={styles.container}>
            {/* Fixed Video Header */}
            <View style={[styles.videoContainer, scrollY > 50 && styles.videoContainerShadow]}>
                <Image
                    source={require("../assets/images/login.png")}
                    style={styles.video}
                />

                <View style={styles.topIcons}>
                    <TouchableOpacity 
                        style={styles.iconCircle}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={18} color="#FFF" />
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.iconCircle}>
                        <Ionicons name="settings-outline" size={18} color="#FFF" />
                    </TouchableOpacity>
                </View>

                <View style={styles.playBtn}>
                    <Ionicons name="play" size={28} color="#FFF" />
                </View>

                <View style={styles.controls}>
                    <Text style={styles.time}>04:15</Text>

                    <View style={styles.progressBar}>
                        <View style={styles.progressFill} />
                    </View>

                    <Text style={styles.time}>12:30</Text>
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
                <Text style={styles.module}>MODULE 1 • LESSON 1</Text>

                <Text style={styles.title}>
                    Introduction to Macronutrients
                </Text>

                <View style={styles.actions}>
                    <TouchableOpacity style={styles.actionBtn}>
                        <Ionicons name="checkmark-circle-outline" size={18} color="#18B58A" />
                        <Text style={styles.actionText}>Mark Complete</Text>
                    </TouchableOpacity>

                    <TouchableOpacity 
                        style={styles.actionBtn}
                        onPress={() => router.push('/coursenotesscreen')}
                    >
                        <Ionicons name="document-text-outline" size={18} color="#555" />
                        <Text style={styles.actionText}>Notes</Text>
                    </TouchableOpacity>
                </View>

                <Text style={styles.sectionTitle}>Course Progress</Text>
                <Text style={styles.progressLabel}>0% (0/24 Lessons)</Text>

                <View style={styles.progressBarFull}>
                    <View style={styles.progressFillFull} />
                </View>

                <Text style={styles.sectionTitle}>Up Next</Text>

                <Text style={styles.moduleTitle}>
                    Module 1: Fundamentals of Nutrition
                </Text>

                <TouchableOpacity 
                    style={styles.activeLesson}
                    onPress={() => router.push('/coursecheckoutscreen')}
                    activeOpacity={0.7}
                >
                    <View style={styles.activeDot} />
                    <View>
                        <Text style={styles.activeTitle}>
                            Introduction to Macronutrients
                        </Text>
                        <Text style={styles.activeMeta}>Video • 12:30</Text>
                    </View>
                </TouchableOpacity>

                <View style={styles.lessonItem}>
                    <Ionicons name="lock-closed" size={16} color="#AAA" />
                    <View>
                        <Text style={styles.lessonTitle}>
                            Understanding Micronutrients
                        </Text>
                        <Text style={styles.meta}>Video • 15:00</Text>
                    </View>
                </View>

                <View style={styles.lessonItem}>
                    <Ionicons name="lock-closed" size={16} color="#AAA" />
                    <View>
                        <Text style={styles.lessonTitle}>
                            Daily Recommended Intake Guide
                        </Text>
                        <Text style={styles.meta}>Reading • 5 mins</Text>
                    </View>
                </View>

                <View style={styles.lessonItem}>
                    <Ionicons name="lock-closed" size={16} color="#AAA" />
                    <View>
                        <Text style={styles.lessonTitle}>
                            Macronutrient Ratios for Weight Loss
                        </Text>
                        <Text style={styles.meta}>Video • 18:00</Text>
                    </View>
                </View>

                <View style={styles.lessonItem}>
                    <Ionicons name="lock-closed" size={16} color="#AAA" />
                    <View>
                        <Text style={styles.lessonTitle}>
                            Quiz: Macronutrients Basics
                        </Text>
                        <Text style={styles.meta}>Quiz • 10 mins</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFF",
    },

    videoContainer: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 220,
        backgroundColor: "#000",
        zIndex: 10,
    },
    videoContainerShadow: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    video: {
        width: "100%",
        height: "100%",
    },

    topIcons: {
        position: "absolute",
        top: 60,
        left: 20,
        right: 20,
        flexDirection: "row",
        justifyContent: "space-between",
    },

    iconCircle: {
        backgroundColor: "rgba(0,0,0,0.5)",
        padding: 8,
        borderRadius: 20,
    },

    playBtn: {
        position: "absolute",
        top: "40%",
        alignSelf: "center",
        backgroundColor: "#0ca678",
        padding: 16,
        borderRadius: 30,
    },

    controls: {
        position: "absolute",
        bottom: 10,
        left: 10,
        right: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },

    time: {
        color: "#FFF",
        fontSize: 10,
    },

    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: "#555",
        borderRadius: 4,
    },

    progressFill: {
        width: "30%",
        height: "100%",
        backgroundColor: "#0ca678",
    },

    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingTop: 240,
        paddingHorizontal: 16,
        paddingBottom: 30,
    },

    module: {
        fontSize: 12,
        color: "#0ca678",
        fontWeight: "600",
        marginBottom: 4,
    },

    title: {
        fontSize: 22,
        fontWeight: "700",
        marginVertical: 6,
        color: "#111",
    },

    actions: {
        flexDirection: "row",
        gap: 10,
        marginVertical: 16,
    },

    actionBtn: {
        flex: 1,
        backgroundColor: "#e6f7f1",
        padding: 18,
        borderRadius: 10,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 6,
    },

    actionText: {
        fontSize: 14,
        fontWeight: "500",
        color: "#111",
    },

    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        marginTop: 10,
        marginBottom: 8,
        color: "#111",
    },

    progressLabel: {
        fontSize: 12,
        color: "#777",
        marginBottom: 8,
    },

    progressBarFull: {
        height: 6,
        backgroundColor: "#EEE",
        borderRadius: 6,
        overflow: "hidden",
    },

    progressFillFull: {
        width: "0%",
        height: "100%",
        backgroundColor: "#0ca678",
    },

    moduleTitle: {
        fontSize: 14,
        fontWeight: "600",
        marginVertical: 8,
        color: "#333",
    },

    activeLesson: {
        flexDirection: "row",
        backgroundColor: "#0ca678",
        padding: 12,
        borderRadius: 10,
        alignItems: "center",
        marginBottom: 10,
        gap: 10,
    },

    activeDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: "#FFF",
    },

    activeTitle: {
        color: "#FFF",
        fontWeight: "600",
        fontSize: 14,
    },

    activeMeta: {
        fontSize: 11,
        color: "rgba(255,255,255,0.8)",
        marginTop: 2,
    },

    lessonItem: {
        flexDirection: "row",
        gap: 10,
        padding: 12,
        backgroundColor: "#F7F7F7",
        borderRadius: 10,
        marginBottom: 10,
        alignItems: "center",
    },

    lessonTitle: {
        fontSize: 14,
        fontWeight: "500",
        color: "#333",
    },

    meta: {
        fontSize: 11,
        color: "#777",
        marginTop: 2,
    },
});

export default CoursePlayerScreen;