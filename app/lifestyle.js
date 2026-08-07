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
// Dropdown options
const PHYSICAL_ACTIVITY_LEVELS = ["Sedentary", "Lightly Active", "Moderately Active", "Very Active", "Extra Active"];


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


const Lifestyle = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showActivityDropdown, setShowActivityDropdown] = useState(false);
    const [showWakeupDropdown, setShowWakeupDropdown] = useState(false);
    const [showSleepDropdown, setShowSleepDropdown] = useState(false);

    // Generate time options
    const timeOptions = [];
    for (let i = 0; i < 24; i++) {
        for (let j = 0; j < 60; j += 30) {
            const hour = i.toString().padStart(2, '0');
            const minute = j.toString().padStart(2, '0');
            timeOptions.push(`${hour}:${minute}`);
        }
    }

    const [lifestyleData, setLifestyleData] = useState({
        wakeupTime: "", sleepingTime: "", sleepHours: "", alcoholConsumption: false,
        alcoholFrequency: "", alcoholType: "", alcoholQuantity: "", smoking: false,
        cigarettesPerDay: "", drugConsumption: false, drugFrequency: "", dailyWaterIntake: "",
        sittingJob: false, travelFrequency: "", physicalActivityLevel: "", exerciseTypes: "", supplements: ""
    });

    const [formErrors, setFormErrors] = useState({});

    const calculateSleepHours = (wakeup, sleeping) => {
        if (!wakeup || !sleeping) return "";
        const [wakeH, wakeM] = wakeup.split(":").map(Number);
        const [sleepH, sleepM] = sleeping.split(":").map(Number);
        let wakeTotal = wakeH * 60 + wakeM;
        let sleepTotal = sleepH * 60 + sleepM;
        if (sleepTotal > wakeTotal) wakeTotal += 24 * 60;
        const diff = (wakeTotal - sleepTotal) / 60;
        return diff.toFixed(1);
    };

    const handleInputChange = (field, value) => {
        setLifestyleData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: "" }));
        
        if ((field === "wakeupTime" || field === "sleepingTime") && lifestyleData.wakeupTime && lifestyleData.sleepingTime) {
            const sleepHours = calculateSleepHours(lifestyleData.wakeupTime, lifestyleData.sleepingTime);
            setLifestyleData(prev => ({ ...prev, sleepHours }));
        }
    };

    const validateForm = () => {
        const errors = {};
        if (!lifestyleData.wakeupTime) errors.wakeupTime = "Wakeup time required";
        if (!lifestyleData.sleepingTime) errors.sleepingTime = "Sleeping time required";
        if (!lifestyleData.dailyWaterIntake) errors.dailyWaterIntake = "Water intake required";
        if (!lifestyleData.physicalActivityLevel) errors.physicalActivityLevel = "Activity level required";
        
        if (lifestyleData.alcoholConsumption) {
            if (!lifestyleData.alcoholFrequency) errors.alcoholFrequency = "Select frequency";
            if (!lifestyleData.alcoholType) errors.alcoholType = "Select type";
            if (!lifestyleData.alcoholQuantity) errors.alcoholQuantity = "Enter quantity";
        }
        if (lifestyleData.smoking && !lifestyleData.cigarettesPerDay) errors.cigarettesPerDay = "Enter cigarettes per day";
        if (lifestyleData.drugConsumption && !lifestyleData.drugFrequency) errors.drugFrequency = "Select frequency";
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const fetchLifestyleData = async () => {
        setLoading(true);
        try {
            const res = await getProfileStepDetails();
            if (res?.status) {
                const fields = res?.profile_completion?.steps?.lifestyle?.fields || [];
                const fieldMap = {};
                fields.forEach(item => fieldMap[item.name] = item.value);
                
                let sleepHours = fieldMap.sleepHours;
                if (fieldMap.wakeupTime && fieldMap.sleepingTime && !sleepHours) {
                    sleepHours = calculateSleepHours(fieldMap.wakeupTime, fieldMap.sleepingTime);
                }
                
                setLifestyleData({
                    wakeupTime: fieldMap.wakeupTime || "", sleepingTime: fieldMap.sleepingTime || "",
                    sleepHours: sleepHours || "", alcoholConsumption: fieldMap.alcoholConsumption || false,
                    alcoholFrequency: fieldMap.alcoholFrequency || "", alcoholType: fieldMap.alcoholType || "",
                    alcoholQuantity: fieldMap.alcoholQuantity || "", smoking: fieldMap.smoking || false,
                    cigarettesPerDay: fieldMap.cigarettesPerDay || "", drugConsumption: fieldMap.drugConsumption || false,
                    drugFrequency: fieldMap.drugFrequency || "", dailyWaterIntake: fieldMap.dailyWaterIntake || "",
                    sittingJob: fieldMap.sittingJob || false, travelFrequency: fieldMap.travelFrequency || "",
                    physicalActivityLevel: fieldMap.physicalActivityLevel || "", exerciseTypes: fieldMap.exerciseTypes || "",
                    supplements: fieldMap.supplements || ""
                });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to load lifestyle data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!validateForm()) { Alert.alert("Error", "Please fill all required fields"); return; }
        setSaving(true);
        try {
            const response = await updateProfileStep("lifestyle", {
                wakeupTime: lifestyleData.wakeupTime || null, sleepingTime: lifestyleData.sleepingTime || null,
                sleepHours: lifestyleData.sleepHours ? parseFloat(lifestyleData.sleepHours) : null,
                alcoholConsumption: lifestyleData.alcoholConsumption || false,
                alcoholFrequency: lifestyleData.alcoholFrequency || null, alcoholType: lifestyleData.alcoholType || null,
                alcoholQuantity: lifestyleData.alcoholQuantity || null, smoking: lifestyleData.smoking || false,
                cigarettesPerDay: lifestyleData.cigarettesPerDay ? parseInt(lifestyleData.cigarettesPerDay) : null,
                drugConsumption: lifestyleData.drugConsumption || false, drugFrequency: lifestyleData.drugFrequency || null,
                dailyWaterIntake: lifestyleData.dailyWaterIntake ? parseFloat(lifestyleData.dailyWaterIntake) : null,
                sittingJob: lifestyleData.sittingJob || false, travelFrequency: lifestyleData.travelFrequency || null,
                physicalActivityLevel: lifestyleData.physicalActivityLevel || null,
                exerciseTypes: lifestyleData.exerciseTypes || null, supplements: lifestyleData.supplements || null
            });
            if (response?.status) {
                Alert.alert("Success", "Lifestyle information saved!");
                router.push("/dietarypreference");
            } else Alert.alert("Error", response?.message || "Failed to save");
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => { fetchLifestyleData(); }, []);

    // Dropdown Modal Component - Fixed width like PersonalInfoScreen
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
                    <Text style={styles.headerTitle}>Lifestyle</Text>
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
                                <View style={styles.activeLine} /><View style={styles.activeLine} />
                                <View style={styles.activeLine} /><View style={styles.grayLine} /><View style={styles.grayLine} />
                            </View>
                            <Text style={styles.stepText}>Step 3 of 5: Lifestyle</Text>
                        </View>

                        <Text style={styles.label}>Wakeup Time *</Text>
                        <TouchableOpacity 
                            style={[styles.inputBox, formErrors.wakeupTime && styles.inputError]} 
                            onPress={() => setShowWakeupDropdown(true)}
                        >
                            <Text style={[styles.inputText, !lifestyleData.wakeupTime && styles.placeholderText]}>
                                {lifestyleData.wakeupTime || "Select Time"}
                            </Text>
                            <Ionicons name="time-outline" size={18} color="#999" />
                        </TouchableOpacity>
                        {formErrors.wakeupTime && <Text style={styles.errorText}>{formErrors.wakeupTime}</Text>}

                        <Text style={styles.label}>Sleeping Time *</Text>
                        <TouchableOpacity 
                            style={[styles.inputBox, formErrors.sleepingTime && styles.inputError]} 
                            onPress={() => setShowSleepDropdown(true)}
                        >
                            <Text style={[styles.inputText, !lifestyleData.sleepingTime && styles.placeholderText]}>
                                {lifestyleData.sleepingTime || "Select Time"}
                            </Text>
                            <Ionicons name="time-outline" size={18} color="#999" />
                        </TouchableOpacity>
                        {formErrors.sleepingTime && <Text style={styles.errorText}>{formErrors.sleepingTime}</Text>}

                        <Text style={styles.label}>Sleep Hours</Text>
                        <View style={[styles.inputBox, styles.disabledInput]}>
                            <Text style={[styles.inputText, styles.disabledText]}>
                                {lifestyleData.sleepHours || "Auto-calculated"}
                            </Text>
                        </View>

                        <Text style={styles.label}>Alcohol Consumption?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity style={[styles.yesNoBtn, lifestyleData.alcoholConsumption && styles.activeYesNo]} onPress={() => handleInputChange("alcoholConsumption", true)}>
                                <Text style={[styles.yesNoText, lifestyleData.alcoholConsumption && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.yesNoBtn, !lifestyleData.alcoholConsumption && styles.activeYesNo]} onPress={() => handleInputChange("alcoholConsumption", false)}>
                                <Text style={[styles.yesNoText, !lifestyleData.alcoholConsumption && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {lifestyleData.alcoholConsumption && (
                            <View>
                                <TextInput 
                                    style={[styles.input, formErrors.alcoholFrequency && styles.inputError]} 
                                    placeholder="Frequency (e.g., Weekly)" 
                                    value={lifestyleData.alcoholFrequency} 
                                    onChangeText={(t) => handleInputChange("alcoholFrequency", t)} 
                                />
                                {formErrors.alcoholFrequency && <Text style={styles.errorText}>{formErrors.alcoholFrequency}</Text>}
                                <TextInput 
                                    style={[styles.input, formErrors.alcoholType && styles.inputError]} 
                                    placeholder="Type (e.g., Beer, Wine)" 
                                    value={lifestyleData.alcoholType} 
                                    onChangeText={(t) => handleInputChange("alcoholType", t)} 
                                />
                                {formErrors.alcoholType && <Text style={styles.errorText}>{formErrors.alcoholType}</Text>}
                                <TextInput 
                                    style={[styles.input, formErrors.alcoholQuantity && styles.inputError]} 
                                    placeholder="Quantity" 
                                    value={lifestyleData.alcoholQuantity} 
                                    onChangeText={(t) => handleInputChange("alcoholQuantity", t)} 
                                />
                                {formErrors.alcoholQuantity && <Text style={styles.errorText}>{formErrors.alcoholQuantity}</Text>}
                            </View>
                        )}

                        <Text style={styles.label}>Smoking?</Text>
                        <View style={styles.row}>
                            <TouchableOpacity style={[styles.yesNoBtn, lifestyleData.smoking && styles.activeYesNo]} onPress={() => handleInputChange("smoking", true)}>
                                <Text style={[styles.yesNoText, lifestyleData.smoking && styles.activeYesNoText]}>Yes</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.yesNoBtn, !lifestyleData.smoking && styles.activeYesNo]} onPress={() => handleInputChange("smoking", false)}>
                                <Text style={[styles.yesNoText, !lifestyleData.smoking && styles.activeYesNoText]}>No</Text>
                            </TouchableOpacity>
                        </View>

                        {lifestyleData.smoking && (
                            <>
                                <TextInput 
                                    style={[styles.input, formErrors.cigarettesPerDay && styles.inputError]} 
                                    placeholder="Cigarettes per day" 
                                    keyboardType="numeric" 
                                    value={lifestyleData.cigarettesPerDay} 
                                    onChangeText={(t) => handleInputChange("cigarettesPerDay", t)} 
                                />
                                {formErrors.cigarettesPerDay && <Text style={styles.errorText}>{formErrors.cigarettesPerDay}</Text>}
                            </>
                        )}

                        <Text style={styles.label}>Daily Water Intake (Liters) *</Text>
                        <TextInput 
                            style={[styles.input, formErrors.dailyWaterIntake && styles.inputError]} 
                            placeholder="e.g., 2.5" 
                            keyboardType="numeric" 
                            value={lifestyleData.dailyWaterIntake} 
                            onChangeText={(t) => handleInputChange("dailyWaterIntake", t)} 
                        />
                        {formErrors.dailyWaterIntake && <Text style={styles.errorText}>{formErrors.dailyWaterIntake}</Text>}

                        <Text style={styles.label}>Physical Activity Level *</Text>
                        <TouchableOpacity 
                            style={[styles.inputBox, formErrors.physicalActivityLevel && styles.inputError]} 
                            onPress={() => setShowActivityDropdown(true)}
                        >
                            <Text style={[styles.inputText, !lifestyleData.physicalActivityLevel && styles.placeholderText]}>
                                {lifestyleData.physicalActivityLevel || "Select Level"}
                            </Text>
                            <Ionicons name="chevron-down" size={18} color="#999" />
                        </TouchableOpacity>
                        {formErrors.physicalActivityLevel && <Text style={styles.errorText}>{formErrors.physicalActivityLevel}</Text>}

                        <Text style={styles.label}>Exercise Types</Text>
                        <TextInput 
                            style={styles.textArea} 
                            multiline 
                            placeholder="e.g., Walking, Yoga" 
                            value={lifestyleData.exerciseTypes} 
                            onChangeText={(t) => handleInputChange("exerciseTypes", t)} 
                        />

                        <Text style={styles.label}>Supplements</Text>
                        <TextInput 
                            style={styles.textArea} 
                            multiline 
                            placeholder="e.g., Protein, Vitamin D" 
                            value={lifestyleData.supplements} 
                            onChangeText={(t) => handleInputChange("supplements", t)} 
                        />

                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                            <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                            {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                        </TouchableOpacity>

                        <View style={styles.bottomSpacer} />
                    </ScrollView>
                </KeyboardAvoidingView>

                {/* Dropdown Modals */}
                <DropdownModal
                    visible={showWakeupDropdown}
                    onClose={() => setShowWakeupDropdown(false)}
                    data={timeOptions}
                    onSelect={(item) => handleInputChange("wakeupTime", item)}
                    title="Wakeup Time"
                    selectedValue={lifestyleData.wakeupTime}
                />

                <DropdownModal
                    visible={showSleepDropdown}
                    onClose={() => setShowSleepDropdown(false)}
                    data={timeOptions}
                    onSelect={(item) => handleInputChange("sleepingTime", item)}
                    title="Sleeping Time"
                    selectedValue={lifestyleData.sleepingTime}
                />

                <DropdownModal
                    visible={showActivityDropdown}
                    onClose={() => setShowActivityDropdown(false)}
                    data={PHYSICAL_ACTIVITY_LEVELS}
                    onSelect={(item) => handleInputChange("physicalActivityLevel", item)}
                    title="Activity Level"
                    selectedValue={lifestyleData.physicalActivityLevel}
                />
            </View>
        </SafeAreaView>
    );
};

export default Lifestyle;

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
        paddingBottom: 10,
    },
    backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },
    
    scrollView: {
        flex: 1,
        backgroundColor: "#F7F7F7",
    },
 
    progressWrap: { backgroundColor: "#F1F1F1", borderRadius: 18, padding: 16, marginBottom: 18 },
    progressRow: { flexDirection: "row", justifyContent: "space-between" },
    activeLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#59B96A" },
    grayLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#DDDDDD" },
    stepText: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 10 },
    label: { fontSize: 14, color: "#9A9A9A", marginBottom: 7, marginTop: 12, fontWeight: "500" },
    input: { height: 50, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, fontSize: 15, marginBottom: 10 },
    inputBox: { height: 50, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
    inputError: { borderColor: "#ff4444" },
    inputText: { fontSize: 15, color: "#111", flex: 1 },
    placeholderText: { color: "#999" },
    disabledInput: { backgroundColor: "#F5F5F5" },
    disabledText: { color: "#999" },
    row: { flexDirection: "row", gap: 12, marginBottom: 10 },
    yesNoBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1, borderColor: "#ECECEC", backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    activeYesNo: { backgroundColor: "#59B96A", borderColor: "#59B96A" },
    yesNoText: { fontSize: 14, color: "#333" },
    activeYesNoText: { color: "#fff" },
    textArea: { minHeight: 80, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", padding: 12, textAlignVertical: "top", marginBottom: 10 },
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
                        marginBottom: 20, 

    },
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
    bottomSpacer: { height: 30 },

    // Dropdown styles - Fixed width like PersonalInfoScreen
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