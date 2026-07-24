import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { getProfileStepDetails, updateProfileStep } from "../apis/api";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const MedicalDetails = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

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
                {/* Header - Same as PersonalInfoScreen */}
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Medical Details</Text>
                    <View style={{ width: 34 }} />
                </View>

                {/* ScrollView - Same as PersonalInfoScreen */}
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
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

                    <Text style={styles.label}>Blood Group *</Text>
                    <TouchableOpacity style={styles.inputBox}>
                        <Text style={styles.inputText}>{medicalData.bloodGroup || "Select Blood Group"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#999" />
                    </TouchableOpacity>
                    {formErrors.bloodGroup && <Text style={styles.errorText}>{formErrors.bloodGroup}</Text>}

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
                                style={styles.textArea} 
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
                                style={styles.textArea} 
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
                                style={styles.textArea} 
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
                                style={styles.textArea} 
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
                                style={styles.textArea} 
                                multiline 
                                placeholder="Specify family conditions..." 
                                value={medicalData.familyMedicalConditionsDetails} 
                                onChangeText={(t) => handleInputChange("familyMedicalConditionsDetails", t)} 
                            />
                            {formErrors.familyMedicalConditionsDetails && <Text style={styles.errorText}>{formErrors.familyMedicalConditionsDetails}</Text>}
                        </>
                    )}

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                        <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                        {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default MedicalDetails;

const styles = StyleSheet.create({
    // ✅ Changed: Removed paddingVertical
    safeArea: { flex: 1, backgroundColor: "#F7F7F7" },
    container: { flex: 1, backgroundColor: "#F7F7F7" },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    
    // ✅ Changed: Removed position:absolute, added borderBottom
    fixedHeader: { 
        height: 82, 
        paddingTop: 40, 
        paddingHorizontal: HORIZONTAL_PADDING, 
        flexDirection: "row", 
        alignItems: "center", 
        justifyContent: "space-between", 
        backgroundColor: "#F7F7F7",
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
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
    
    // ✅ Added: New style
    scrollView: {
        flex: 1,
        backgroundColor: "#F7F7F7",
    },
    
    // ✅ Changed: paddingTop from 100 to 10
    scrollContent: { 
        paddingTop: 10, 
        paddingHorizontal: HORIZONTAL_PADDING, 
        paddingBottom: 30 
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
        justifyContent: "space-between" 
    },
    
    inputText: { fontSize: 14, color: "#111" },
    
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
        marginTop: 30, 
        height: 52, 
        borderRadius: 12, 
        backgroundColor: "#59B96A", 
        justifyContent: "center", 
        alignItems: "center", 
        flexDirection: "row", 
        gap: 6 
    },
    
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});