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

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const PersonalInfoScreen = () => {
    const router = useRouter();

    const [formData, setFormData] = useState({
        firstName: "Sarah",
        lastName: "Jenkins",
        email: "sarah.jenkins@example.com",
        phone: "+1 (555) 123-4567",
        dob: "15 Oct 1991",
        gender: "Female",
        height: "165",
        weight: "64.5",
    });

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.fixedHeader}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => router.back()}  // Add this
                    >
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>Personal Info</Text>

                    <View style={{ width: 34 }} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Progress */}
                    <View style={styles.progressWrap}>
                        <View style={styles.progressBg}>
                            <View style={styles.progressFill} />
                        </View>
                        <Text style={styles.stepText}>Step 1 of 5: Personal Details</Text>
                    </View>

                    {/* Avatar */}
                    <View style={styles.avatarWrap}>
                        <Image
                            source={{
                                uri: "https://randomuser.me/api/portraits/women/44.jpg",
                            }}
                            style={styles.avatar}
                        />

                        <TouchableOpacity style={styles.cameraBtn}>
                            <Ionicons name="camera" size={14} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Form */}
                    <View style={styles.formArea}>
                        <Text style={styles.label}>First Name</Text>
                        <TextInput
                            value={formData.firstName}
                            style={styles.input}
                            placeholder="First Name"
                        />

                        <Text style={styles.label}>Last Name</Text>
                        <TextInput
                            value={formData.lastName}
                            style={styles.input}
                            placeholder="Last Name"
                        />

                        <Text style={styles.label}>Email Address</Text>
                        <TextInput
                            value={formData.email}
                            style={styles.input}
                            placeholder="Email"
                        />

                        <Text style={styles.label}>Phone Number</Text>
                        <TextInput
                            value={formData.phone}
                            style={styles.input}
                            placeholder="Phone"
                        />

                        {/* Row */}
                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Date of Birth</Text>
                                <TouchableOpacity style={styles.inputBox}>
                                    <Text style={styles.inputText}>{formData.dob}</Text>
                                    <Ionicons
                                        name="calendar-outline"
                                        size={18}
                                        color="#888"
                                    />
                                </TouchableOpacity>
                            </View>

                            <View style={styles.half}>
                                <Text style={styles.label}>Gender</Text>
                                <TouchableOpacity style={styles.inputBox}>
                                    <Text style={styles.inputText}>{formData.gender}</Text>
                                    <Ionicons
                                        name="chevron-down"
                                        size={18}
                                        color="#888"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Row */}
                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Height (cm)</Text>
                                <TextInput
                                    value={formData.height}
                                    style={styles.input}
                                />
                            </View>

                            <View style={styles.half}>
                                <Text style={styles.label}>Weight (kg)</Text>
                                <TextInput
                                    value={formData.weight}
                                    style={styles.input}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.saveBtn}
                            onPress={() => router.push("/medicaldetail")}
                        >
                            <Text style={styles.saveText}>Save & Next</Text>
                            <Ionicons
                                name="arrow-forward"
                                size={16}
                                color="#fff"
                                style={{ marginLeft: 6 }}
                            />
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default PersonalInfoScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8F8F8",
        paddingVertical: height * 0.03,
    },

    container: {
        flex: 1,
        backgroundColor: "#F8F8F8",
    },

    fixedHeader: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        height: 82,
        paddingTop: 40,
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F8F8F8",
    },

    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
    fontSize: 26,
            fontWeight: "700",
        color: "#111",
    },

    scrollContent: {
        paddingTop: 95,
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingBottom: 30,
    },

    progressWrap: {
        backgroundColor: "#F1F1F1",
        borderRadius: 18,
        padding: 16,
        marginBottom: 22,
    },

    progressBg: {
        height: 4,
        backgroundColor: "#DDD",
        borderRadius: 10,
        overflow: "hidden",
    },

    progressFill: {
        width: "20%",
        height: "100%",
        backgroundColor: "#58B86C",
        borderRadius: 10,
    },

    stepText: {
        marginTop: 10,
        fontSize: 11,
        color: "#999",
        textAlign: "center",
    },

    avatarWrap: {
        alignItems: "center",
        marginBottom: 24,
    },

    avatar: {
        width: 74,
        height: 74,
        borderRadius: 37,
    },

    cameraBtn: {
        position: "absolute",
        bottom: 0,
        right: "37%",
        backgroundColor: "#58B86C",
        width: 22,
        height: 22,
        borderRadius: 11,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "#fff",
    },

    formArea: {},

    label: {
        fontSize: 14,
        color: "#9A9A9A",
        marginBottom: 7,
        marginTop: 10,
        fontWeight: "500",
    },

    input: {
        height: 48,
        backgroundColor: "#fff",
        borderRadius: 10,
        paddingHorizontal: 14,
        fontSize: 15,
        color: "#111",
        borderWidth: 1,
        borderColor: "#ECECEC",
    },

    row: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    half: {
        width: "48%",
    },

    inputBox: {
        height: 48,
        backgroundColor: "#fff",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#ECECEC",
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    inputText: {
        fontSize: 14,
        color: "#111",
    },

    saveBtn: {
        marginTop: 28,
        height: 52,
        borderRadius: 12,
        backgroundColor: "#58B86C",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
    },

    saveText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
    },
});