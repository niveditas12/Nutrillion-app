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


// Blood Group options
const BLOOD_GROUP_OPTIONS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const MedicalDetails = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showBloodGroupDropdown, setShowBloodGroupDropdown] = useState(false);

    const [medicalData, setMedicalData] = useState({
        bloodGroup: "", height: "", weight: "", bmi: "", bmiStatus: "",
        allergies: false, allergiesDetails: "", currentMedicalConditions: false,
        currentMedicalConditionsDetails: "", pastMedicalHistory: false,
        pastMedicalHistoryDetails: "", surgeries: false, surgeriesDetails: "",
        currentMedications: "", familyMedicalConditions: false,
        familyMedicalConditionsDetails: ""
    });

    const [formErrors, setFormErrors] = useState({});

    const handleInputChange = (field, value) => {
        setMedicalData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: "" }));
    };

    const validateForm = () => {
        const errors = {};
        if (!medicalData.bloodGroup) errors.bloodGroup = "Blood group required";
        if (medicalData.allergies && !medicalData.allergiesDetails?.trim()) errors.allergiesDetails = "Please specify allergies";
        if (medicalData.currentMedicalConditions && !medicalData.currentMedicalConditionsDetails?.trim()) errors.currentMedicalConditionsDetails = "Please specify conditions";
        if (medicalData.pastMedicalHistory && !medicalData.pastMedicalHistoryDetails?.trim()) errors.pastMedicalHistoryDetails = "Please specify history";
        if (medicalData.surgeries && !medicalData.surgeriesDetails?.trim()) errors.surgeriesDetails = "Please specify surgeries";
        if (medicalData.familyMedicalConditions && !medicalData.familyMedicalConditionsDetails?.trim()) errors.familyMedicalConditionsDetails = "Please specify conditions";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const fetchMedicalData = async () => {
        setLoading(true);
        try {
            const res = await getProfileStepDetails();
            if (res?.status) {
                const medicalFields = res?.profile_completion?.steps?.medical?.fields || [];
                const personalFields = res?.profile_completion?.steps?.personal?.fields || [];

                const medicalMap = {};
                medicalFields.forEach(item => medicalMap[item.name] = item.value);
                const personalMap = {};
                personalFields.forEach(item => personalMap[item.name] = item.value);

                let bmiStatus = "";
                const bmiValue = personalMap.bmi;
                if (bmiValue) {
                    if (bmiValue < 18.5) bmiStatus = "Underweight";
                    else if (bmiValue >= 18.5 && bmiValue < 25) bmiStatus = "Normal weight";
                    else if (bmiValue >= 25 && bmiValue < 30) bmiStatus = "Overweight";
                    else bmiStatus = "Obese";
                }

                setMedicalData({
                    bloodGroup: personalMap.bloodGroup || "", height: personalMap.height || "",
                    weight: personalMap.weight || "", bmi: personalMap.bmi || "", bmiStatus: bmiStatus,
                    allergies: medicalMap.allergies || false, allergiesDetails: medicalMap.allergiesDetails || "",
                    currentMedicalConditions: medicalMap.currentMedicalConditions || false,
                    currentMedicalConditionsDetails: medicalMap.currentMedicalConditionsDetails || "",
                    pastMedicalHistory: medicalMap.pastMedicalHistory || false,
                    pastMedicalHistoryDetails: medicalMap.pastMedicalHistoryDetails || "",
                    surgeries: medicalMap.surgeries || false, surgeriesDetails: medicalMap.surgeriesDetails || "",
                    currentMedications: medicalMap.currentMedications || "",
                    familyMedicalConditions: medicalMap.familyMedicalConditions || false,
                    familyMedicalConditionsDetails: medicalMap.familyMedicalConditionsDetails || ""
                });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to load medical data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!validateForm()) { Alert.alert("Error", "Please fill all required fields"); return; }
        setSaving(true);
        try {
            const response = await updateProfileStep("medical", {
                allergies: medicalData.allergies || false, allergiesDetails: medicalData.allergiesDetails || null,
                currentMedicalConditions: medicalData.currentMedicalConditions || false,
                currentMedicalConditionsDetails: medicalData.currentMedicalConditionsDetails || null,
                pastMedicalHistory: medicalData.pastMedicalHistory || false,
                pastMedicalHistoryDetails: medicalData.pastMedicalHistoryDetails || null,
                surgeries: medicalData.surgeries || false, surgeriesDetails: medicalData.surgeriesDetails || null,
                currentMedications: medicalData.currentMedications || null,
                familyMedicalConditions: medicalData.familyMedicalConditions || false,
                familyMedicalConditionsDetails: medicalData.familyMedicalConditionsDetails || null
            });
            if (response?.status) {
                Alert.alert("Success", "Medical information saved!");
                router.push("/lifestyle");
            } else Alert.alert("Error", response?.message || "Failed to save");
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => { fetchMedicalData(); }, []);

    if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#58B86C" /></View>;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Medical Details</Text>
                    <View style={{ width: 34 }} />
                </View>

                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
                >
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.scrollContent}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        <View style={styles.progressWrap}>
                            <View style={styles.progressRow}>
                                <View style={styles.activeLine} />
                                <View style={styles.activeLine} />
                                <View style={styles.grayLine} />
                                <View style={styles.grayLine} />
                                <View style={styles.grayLine} />
                            </View>
                            <Text style={styles.stepText}>Step 2 of 5: Medical Details</Text>
                        </View>

                        {/* Blood Group - Enabled */}
                        {/* <Text style={styles.label}>Blood Group *</Text>
                        <TouchableOpacity 
                            style={[styles.inputBox, formErrors.bloodGroup && styles.inputError]} 
                            onPress={() => setShowBloodGroupDropdown(true)}
                        >
                            <Text style={[styles.inputText, !medicalData.bloodGroup && styles.placeholderText]}>
                                {medicalData.bloodGroup || "Select Blood Group"}
                            </Text>
                            <Ionicons name="chevron-down" size={18} color="#999" />
                        </TouchableOpacity>
                        {formErrors.bloodGroup && <Text style={styles.errorText}>{formErrors.bloodGroup}</Text>} */}

                        <Text style={styles.label}>Any Allergies?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, medicalData.allergies && styles.activeYesNo]}
                                onPress={() => handleInputChange("allergies", true)}
                            >
                                <Text style={[styles.yesNoText, medicalData.allergies && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, !medicalData.allergies && styles.activeYesNo]}
                                onPress={() => handleInputChange("allergies", false)}
                            >
                                <Text style={[styles.yesNoText, !medicalData.allergies && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {medicalData.allergies && (
                            <>
                                <TextInput
                                    style={[styles.textArea, formErrors.allergiesDetails && styles.inputError]}
                                    multiline
                                    placeholder="Specify allergies..."
                                    value={medicalData.allergiesDetails}
                                    onChangeText={(t) => handleInputChange("allergiesDetails", t)}
                                />
                                {formErrors.allergiesDetails && <Text style={styles.errorText}>{formErrors.allergiesDetails}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Current Medical Conditions?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, medicalData.currentMedicalConditions && styles.activeYesNo]}
                                onPress={() => handleInputChange("currentMedicalConditions", true)}
                            >
                                <Text style={[styles.yesNoText, medicalData.currentMedicalConditions && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, !medicalData.currentMedicalConditions && styles.activeYesNo]}
                                onPress={() => handleInputChange("currentMedicalConditions", false)}
                            >
                                <Text style={[styles.yesNoText, !medicalData.currentMedicalConditions && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {medicalData.currentMedicalConditions && (
                            <>
                                <TextInput
                                    style={[styles.textArea, formErrors.currentMedicalConditionsDetails && styles.inputError]}
                                    multiline
                                    placeholder="Specify conditions..."
                                    value={medicalData.currentMedicalConditionsDetails}
                                    onChangeText={(t) => handleInputChange("currentMedicalConditionsDetails", t)}
                                />
                                {formErrors.currentMedicalConditionsDetails && <Text style={styles.errorText}>{formErrors.currentMedicalConditionsDetails}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Past Medical History?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, medicalData.pastMedicalHistory && styles.activeYesNo]}
                                onPress={() => handleInputChange("pastMedicalHistory", true)}
                            >
                                <Text style={[styles.yesNoText, medicalData.pastMedicalHistory && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, !medicalData.pastMedicalHistory && styles.activeYesNo]}
                                onPress={() => handleInputChange("pastMedicalHistory", false)}
                            >
                                <Text style={[styles.yesNoText, !medicalData.pastMedicalHistory && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {medicalData.pastMedicalHistory && (
                            <>
                                <TextInput
                                    style={[styles.textArea, formErrors.pastMedicalHistoryDetails && styles.inputError]}
                                    multiline
                                    placeholder="Specify history..."
                                    value={medicalData.pastMedicalHistoryDetails}
                                    onChangeText={(t) => handleInputChange("pastMedicalHistoryDetails", t)}
                                />
                                {formErrors.pastMedicalHistoryDetails && <Text style={styles.errorText}>{formErrors.pastMedicalHistoryDetails}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Any Surgeries?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, medicalData.surgeries && styles.activeYesNo]}
                                onPress={() => handleInputChange("surgeries", true)}
                            >
                                <Text style={[styles.yesNoText, medicalData.surgeries && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, !medicalData.surgeries && styles.activeYesNo]}
                                onPress={() => handleInputChange("surgeries", false)}
                            >
                                <Text style={[styles.yesNoText, !medicalData.surgeries && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {medicalData.surgeries && (
                            <>
                                <TextInput
                                    style={[styles.textArea, formErrors.surgeriesDetails && styles.inputError]}
                                    multiline
                                    placeholder="Specify surgeries..."
                                    value={medicalData.surgeriesDetails}
                                    onChangeText={(t) => handleInputChange("surgeriesDetails", t)}
                                />
                                {formErrors.surgeriesDetails && <Text style={styles.errorText}>{formErrors.surgeriesDetails}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Current Medications</Text>
                        <TextInput
                            style={styles.textArea}
                            multiline
                            placeholder="List medications..."
                            value={medicalData.currentMedications}
                            onChangeText={(t) => handleInputChange("currentMedications", t)}
                        />

                        <Text style={styles.label}>Family Medical Conditions?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, medicalData.familyMedicalConditions && styles.activeYesNo]}
                                onPress={() => handleInputChange("familyMedicalConditions", true)}
                            >
                                <Text style={[styles.yesNoText, medicalData.familyMedicalConditions && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.yesNoBtn, !medicalData.familyMedicalConditions && styles.activeYesNo]}
                                onPress={() => handleInputChange("familyMedicalConditions", false)}
                            >
                                <Text style={[styles.yesNoText, !medicalData.familyMedicalConditions && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {medicalData.familyMedicalConditions && (
                            <>
                                <TextInput
                                    style={[styles.textArea, formErrors.familyMedicalConditionsDetails && styles.inputError]}
                                    multiline
                                    placeholder="Specify family conditions..."
                                    value={medicalData.familyMedicalConditionsDetails}
                                    onChangeText={(t) => handleInputChange("familyMedicalConditionsDetails", t)}
                                />
                                {formErrors.familyMedicalConditionsDetails && <Text style={styles.errorText}>{formErrors.familyMedicalConditionsDetails}</Text>}
                            </>
                        )}

                        {/* Save Button - Same as PersonalInfoScreen */}
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                            <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                            {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                        </TouchableOpacity>

                        <View style={styles.bottomSpacer} />
                    </ScrollView>
                </KeyboardAvoidingView>

                {/* Blood Group Dropdown Modal - Same style as PersonalInfoScreen */}
                <Modal
                    visible={showBloodGroupDropdown}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowBloodGroupDropdown(false)}
                >
                    <TouchableWithoutFeedback onPress={() => setShowBloodGroupDropdown(false)}>
                        <View style={styles.dropdownOverlay}>
                            <TouchableWithoutFeedback>
                                <View style={styles.dropdownModal}>
                                    <View style={styles.dropdownHeader}>
                                        <Text style={styles.dropdownHeaderTitle}>Select Blood Group</Text>
                                        <TouchableOpacity onPress={() => setShowBloodGroupDropdown(false)}>
                                            <Ionicons name="close" size={24} color="#666" />
                                        </TouchableOpacity>
                                    </View>
                                    <FlatList
                                        data={BLOOD_GROUP_OPTIONS}
                                        keyExtractor={(item) => item}
                                        renderItem={({ item }) => (
                                            <TouchableOpacity
                                                style={styles.dropdownItem}
                                                onPress={() => {
                                                    handleInputChange("bloodGroup", item);
                                                    setShowBloodGroupDropdown(false);
                                                }}
                                            >
                                                <Text style={[
                                                    styles.dropdownItemText,
                                                    medicalData.bloodGroup === item && styles.dropdownItemSelected
                                                ]}>
                                                    {item}
                                                </Text>
                                                {medicalData.bloodGroup === item && (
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
            </View>
        </SafeAreaView>
    );
};

export default MedicalDetails;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#F7F7F7" },
    container: {
        flex: 1,
        backgroundColor: "#F7F7F7",
        position: 'relative',
    },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

   
    fixedHeader: {
        position: 'absolute',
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
    },

    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center"
    },

    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },

    scrollView: {
        flex: 1,
        backgroundColor: "#F7F7F7",
    },

 

    progressWrap: {
        backgroundColor: "#F1F1F1",
        borderRadius: 18,
        padding: 16,
        marginBottom: 18
    },

    progressRow: { flexDirection: "row", justifyContent: "space-between" },
    activeLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#59B96A" },
    grayLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#DDDDDD" },
    stepText: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 10 },

    label: {
        fontSize: 14,
        color: "#9A9A9A",
        marginBottom: 7,
        marginTop: 12,
        fontWeight: "500"
    },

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
        marginBottom: 10,
    },

    inputError: { borderColor: "#ff4444" },
    inputText: { fontSize: 14, color: "#111" },
    placeholderText: { color: "#999" },

    row: { flexDirection: "row", gap: 12, marginBottom: 10 },

    yesNoBtn: {
        flex: 1,
        height: 44,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#ECECEC",
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center"
    },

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
        gap: 6,
        shadowColor: "#59B96A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: 25,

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