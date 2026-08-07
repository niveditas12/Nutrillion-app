import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    KeyboardAvoidingView,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from "react-native";
import { getProfileStepDetails, updateProfileStep } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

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

// Dropdown options
const TIME_FRAME_OPTIONS = [
    "1 month", "2 months", "3 months", "4 months", "5 months", "6 months",
    "8 months", "10 months", "12 months", "16 weeks", "20 weeks", "24 weeks"
];

const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();

const HealthGoals = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showTimeFrameDropdown, setShowTimeFrameDropdown] = useState(false);

    const [goalsData, setGoalsData] = useState({
        healthGoals: "", targetTimeFrame: "", previousAttempts: false,
        previousApproach: "", challenges: ""
    });

    const [formErrors, setFormErrors] = useState({});

    const handleInputChange = (field, value) => {
        setGoalsData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: "" }));
    };

    const validateForm = () => {
        const errors = {};
        if (!goalsData.healthGoals) errors.healthGoals = "Health goals required";
        if (!goalsData.targetTimeFrame) errors.targetTimeFrame = "Target time frame required";
        if (!goalsData.challenges) errors.challenges = "Challenges required";
        if (goalsData.previousAttempts && !goalsData.previousApproach) errors.previousApproach = "Describe approach used";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const fetchGoalsData = async () => {
        setLoading(true);
        try {
            const res = await getProfileStepDetails();
            if (res?.status) {
                const fields = res?.profile_completion?.steps?.goals?.fields || [];
                const fieldMap = {};
                fields.forEach(item => fieldMap[item.name] = item.value);
                
                setGoalsData({
                    healthGoals: fieldMap.healthGoals || "", targetTimeFrame: fieldMap.targetTimeFrame || "",
                    previousAttempts: fieldMap.previousAttempts || false,
                    previousApproach: fieldMap.previousApproach || "", challenges: fieldMap.challenges || ""
                });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to load goals data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!validateForm()) { Alert.alert("Error", "Please fill all required fields"); return; }
        setSaving(true);
        try {
            const response = await updateProfileStep("goals", {
                healthGoals: goalsData.healthGoals || null, targetTimeFrame: goalsData.targetTimeFrame || null,
                previousAttempts: goalsData.previousAttempts || false,
                previousApproach: goalsData.previousApproach || null, challenges: goalsData.challenges || null
            });
            if (response?.status) {
                Alert.alert("Success", "Profile completed successfully!");
                // Navigate to profile page
                router.push("/profile");
            } else Alert.alert("Error", response?.message || "Failed to save");
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => { fetchGoalsData(); }, []);

    // Dropdown Modal Component
    const DropdownModal = ({ visible, onClose, data, onSelect, title, selectedValue }) => (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <TouchableWithoutFeedback onPress={onClose}>
                <View style={styles.dropdownOverlay}>
                    <TouchableWithoutFeedback>
                        <View style={styles.dropdownModal}>
                            <View style={styles.dropdownHeader}>
                                <Text style={styles.dropdownHeaderTitle}>Select {title}</Text>
                                <TouchableOpacity onPress={onClose}>
                                    <Ionicons name="close" size={24} color="#666" />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={data}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.dropdownItem}
                                        onPress={() => {
                                            onSelect(item);
                                            onClose();
                                        }}
                                    >
                                        <Text style={[
                                            styles.dropdownItemText,
                                            selectedValue === item && styles.dropdownItemSelected
                                        ]}>
                                            {item}
                                        </Text>
                                        {selectedValue === item && (
                                            <Ionicons name="checkmark" size={18} color="#58B86C" />
                                        )}
                                    </TouchableOpacity>
                                )}
                                style={styles.dropdownList}
                                showsVerticalScrollIndicator={false}
                            />
                        </View>
                    </TouchableWithoutFeedback>
                </View>
            </TouchableWithoutFeedback>
        </Modal>
    );

    if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#59B96A" /></View>;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Health Goals</Text>
                    <View style={{ width: 34 }} />
                </View>

                <KeyboardAvoidingView 
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
                >
                    <ScrollView 
                        contentContainerStyle={styles.scrollContent}
                        keyboardShouldPersistTaps="handled"
                        showsVerticalScrollIndicator={false}
                    >
                        <View style={styles.progressWrap}>
                            <View style={styles.progressRow}>
                                <View style={styles.activeLine} /><View style={styles.activeLine} />
                                <View style={styles.activeLine} /><View style={styles.activeLine} />
                                <View style={styles.activeLine} />
                            </View>
                            <Text style={styles.stepText}>Step 5 of 5: Health Goals</Text>
                        </View>

                        <Text style={styles.label}>Health Goals *</Text>
                        <TextInput 
                            style={[styles.textArea, formErrors.healthGoals && styles.inputError]} 
                            multiline 
                            placeholder="e.g., Weight Loss, Muscle Gain, Overall Health" 
                            value={goalsData.healthGoals} 
                            onChangeText={(t) => handleInputChange("healthGoals", t)} 
                        />
                        {formErrors.healthGoals && <Text style={styles.errorText}>{formErrors.healthGoals}</Text>}

                        <Text style={styles.label}>Target Time Frame *</Text>
                        <TouchableOpacity 
                            style={[styles.inputBox, formErrors.targetTimeFrame && styles.inputError]} 
                            onPress={() => setShowTimeFrameDropdown(true)}
                        >
                            <Text style={[styles.inputText, !goalsData.targetTimeFrame && styles.placeholderText]}>
                                {goalsData.targetTimeFrame || "Select"}
                            </Text>
                            <Ionicons name="chevron-down" size={18} color="#999" />
                        </TouchableOpacity>
                        {formErrors.targetTimeFrame && <Text style={styles.errorText}>{formErrors.targetTimeFrame}</Text>}

                        <Text style={styles.label}>Previous Attempts?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity style={[styles.yesNoBtn, goalsData.previousAttempts && styles.activeYesNo]} onPress={() => handleInputChange("previousAttempts", true)}>
                                <Text style={[styles.yesNoText, goalsData.previousAttempts && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.yesNoBtn, !goalsData.previousAttempts && styles.activeYesNo]} onPress={() => handleInputChange("previousAttempts", false)}>
                                <Text style={[styles.yesNoText, !goalsData.previousAttempts && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {goalsData.previousAttempts && (
                            <>
                                <TextInput 
                                    style={[styles.textArea, formErrors.previousApproach && styles.inputError]} 
                                    multiline 
                                    placeholder="What approach did you use?" 
                                    value={goalsData.previousApproach} 
                                    onChangeText={(t) => handleInputChange("previousApproach", t)} 
                                />
                                {formErrors.previousApproach && <Text style={styles.errorText}>{formErrors.previousApproach}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Challenges/Barriers *</Text>
                        <TextInput 
                            style={[styles.textArea, formErrors.challenges && styles.inputError]} 
                            multiline 
                            placeholder="What challenges have you faced?" 
                            value={goalsData.challenges} 
                            onChangeText={(t) => handleInputChange("challenges", t)} 
                        />
                        {formErrors.challenges && <Text style={styles.errorText}>{formErrors.challenges}</Text>}

                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                            <Text style={styles.saveText}>{saving ? "Saving..." : "Complete Profile"}</Text>
                            {!saving && <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{ marginLeft: 6 }} />}
                        </TouchableOpacity>

                        <View style={styles.bottomSpacer} />
                    </ScrollView>
                </KeyboardAvoidingView>

                {/* Dropdown Modal */}
                <DropdownModal
                    visible={showTimeFrameDropdown}
                    onClose={() => setShowTimeFrameDropdown(false)}
                    data={TIME_FRAME_OPTIONS}
                    onSelect={(item) => handleInputChange("targetTimeFrame", item)}
                    title="Target Time Frame"
                    selectedValue={goalsData.targetTimeFrame}
                />
            </View>
        </SafeAreaView>
    );
};

export default HealthGoals;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#F7F7F7"},
    container: { 
        flex: 1, 
        backgroundColor: "#F7F7F7",
        position: 'relative', 
    },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    
    fixedHeader: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F7F7F7",
        borderBottomColor: '#F0F0F0',
    },
    
    scrollContent: {
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
        paddingBottom: 10,
    },
    backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },
    
    progressWrap: { backgroundColor: "#F1F1F1", borderRadius: 18, padding: 16, marginBottom: 18 },
    progressRow: { flexDirection: "row", justifyContent: "space-between" },
    activeLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#59B96A" },
    stepText: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 10 },
    label: { fontSize: 14, color: "#9A9A9A", marginBottom: 7, marginTop: 12, fontWeight: "500" },
    inputBox: { 
        height: 50, 
        borderRadius: 10, 
        backgroundColor: "#fff", 
        borderWidth: 1, 
        borderColor: "#ECECEC", 
        paddingHorizontal: 14, 
        flexDirection: "row", 
        alignItems: "center", 
        justifyContent: "space-between", 
        marginBottom: 10 
    },
    inputError: { borderColor: "#ff4444" },
    inputText: { fontSize: 15, color: "#111", flex: 1 },
    placeholderText: { color: "#999" },
    row: { flexDirection: "row", gap: 12, marginBottom: 10 },
    yesNoBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1, borderColor: "#ECECEC", backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    activeYesNo: { backgroundColor: "#59B96A", borderColor: "#59B96A" },
    yesNoText: { fontSize: 14, color: "#333" },
    activeYesNoText: { color: "#fff" },
    textArea: { 
        minHeight: 80, 
        borderRadius: 10, 
        backgroundColor: "#fff", 
        borderWidth: 1, 
        borderColor: "#ECECEC", 
        padding: 12, 
        textAlignVertical: "top", 
        marginBottom: 10 
    },
    errorText: { color: "#ff4444", fontSize: 12, marginBottom: 8 },
    saveBtn: { 
        marginTop: 20, 
        height: 52, 
        borderRadius: 12, 
        backgroundColor: "#59B96A", 
        justifyContent: "center", 
        alignItems: "center", 
        flexDirection: "row",
        shadowColor: "#59B96A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
    bottomSpacer: { height: 30 },

    // Dropdown styles - Same as PersonalInfoScreen
    dropdownOverlay: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.5)",
        justifyContent: "center",
        alignItems: "center",
    },
    dropdownModal: {
        backgroundColor: "#fff",
        borderRadius: 20,
        width: width - 40,
        maxHeight: height * 0.6,
        padding: 20,
    },
    dropdownHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#ECECEC",
    },
    dropdownHeaderTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#24312D",
    },
    dropdownList: {
        maxHeight: 400,
    },
    dropdownItem: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderBottomWidth: 1,
        borderBottomColor: "#F0F0F0",
    },
    dropdownItemText: {
        fontSize: 15,
        color: "#333",
    },
    dropdownItemSelected: {
        color: "#58B86C",
        fontWeight: "600",
    },
});