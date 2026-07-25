import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { appointmentInquiry } from "../apis/api";
import { useToast } from "../components/contexts/ToastContext";

const { width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const HelpSupport = () => {
    const router = useRouter();
    const { showToast } = useToast();

    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!subject.trim()) {
            showToast("Please enter subject", "error");
            return;
        }

        if (!message.trim()) {
            showToast("Please enter message", "error");
            return;
        }

        try {
            setLoading(true);

            const enquiryData = {
                subject: subject.trim(),
                notes: message.trim()
            };

            const response = await appointmentInquiry(enquiryData);

            if (response && response.status === true) {
                showToast("Enquiry submitted successfully", "success");
                setTimeout(() => {
                    router.push("/profile");
                }, 1500);
            } else {
                showToast(response?.message || "Failed to submit enquiry", "error");
            }
        } catch (error) {
            console.error("Enquiry submission error:", error);
            showToast(error.message || "Error submitting enquiry", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => router.back()}
                    style={styles.backButton}
                    activeOpacity={0.7}
                >
                    <Ionicons name="arrow-back" size={22} color="#111" />
                </TouchableOpacity>

                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Enquiry & Support</Text>
                </View>

                <View style={styles.headerRight} />
            </View>

            <ScrollView
                contentContainerStyle={styles.scroll}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.infoCard}>
                    <View style={styles.dot}>
                        <Ionicons name="information-circle" size={20} color="#16A34A" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.infoTitle}>Need immediate help?</Text>
                        <Text style={styles.infoSub}>
                            Our support team is available{" "}
                            <Text style={styles.bold}>Mon–Sat</Text> from{" "}
                            <Text style={styles.bold}>10 AM to 7 PM</Text>.
                        </Text>
                    </View>
                </View>

                <Text style={styles.label}>Subject</Text>
                <TextInput
                    style={styles.input}
                    value={subject}
                    onChangeText={setSubject}
                    placeholder="e.g. Diet Plan Support"
                    placeholderTextColor="#999"
                    editable={!loading}
                />

                <Text style={styles.label}>Message</Text>
                <TextInput
                    style={[styles.input, styles.textArea]}
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    textAlignVertical="top"
                    placeholder="I want guidance for weight loss diet"
                    placeholderTextColor="#999"
                    editable={!loading}
                />

                <Text style={styles.helperText}>
                    Please describe your query in detail so we can assist you better.
                </Text>

                <TouchableOpacity
                    style={[styles.submitBtn, loading && styles.disabledBtn]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text style={styles.submitText}>
                        {loading ? "Submitting..." : "Submit Enquiry"}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default HelpSupport;

const styles = StyleSheet.create({
   container: {
    flex: 1,
    backgroundColor: "#FFF",
    position: 'relative',
},
    scroll: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 58, 
    paddingBottom: 20,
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
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 8, 
    paddingBottom: 10,
    backgroundColor: "#FFF", 
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
},
   backButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
},
    headerCenter: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontWeight: "700",
        fontSize: 24,
        color: "#111",
    },
   headerRight: {
    width: 34, 
},

    infoCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E9F8F1",
        borderRadius: 14,
        padding: 14,
        marginBottom: 24,
                marginTop: 10,

    },
    dot: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#D1FAE5",
        marginRight: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    infoTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#111",
        marginBottom: 4,
    },
    infoSub: {
        fontSize: 13,
        color: "#555",
        lineHeight: 18,
    },
    bold: {
        fontWeight: "700",
        color: "#111",
    },

    label: {
        fontSize: 13,
        fontWeight: "600",
        color: "#333",
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: "#E5E7EB",
        borderRadius: 12,
        paddingHorizontal: 14,
        height: 48,
        backgroundColor: "#F9FAFB",
        marginBottom: 16,
        fontSize: 14,
        color: "#111",
    },
    textArea: {
        height: 120,
        paddingTop: 12,
    },
    helperText: {
        fontSize: 12,
        color: "#888",
        marginBottom: 24,
        lineHeight: 16,
    },
    submitBtn: {
        backgroundColor: "#16A34A",
        height: 52,
        borderRadius: 14,
        justifyContent: "center",
        alignItems: "center",
    },
    disabledBtn: {
        backgroundColor: "#9DC8AA",
        opacity: 0.7,
    },
    submitText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
});