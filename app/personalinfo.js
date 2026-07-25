import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { getProfileStepDetails, updateProfileStep } from "../apis/api";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const PersonalInfoScreen = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profileImage, setProfileImage] = useState(null);
    const [profileImageFile, setProfileImageFile] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [dateOfBirth, setDateOfBirth] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [phoneError, setPhoneError] = useState("");

    const [formData, setFormData] = useState({
        title: "", name: "", gender: "", email: "", mobile: "",
        dateOfBirth: "", age: "", maritalStatus: "", bloodGroup: "",
        education: "", occupation: "", occupationalProfile: "",
        country: "", state: "", city: "", height: "", weight: "",
        bmi: "", bmiStatus: ""
    });

    const [formErrors, setFormErrors] = useState({});

    const calculateBMI = (height, weight) => {
        if (height && weight && height > 0 && weight > 0) {
            const heightInMeters = height / 100;
            const bmiValue = (weight / (heightInMeters * heightInMeters)).toFixed(2);
            let bmiStatus = "";
            if (bmiValue < 18.5) bmiStatus = "Underweight";
            else if (bmiValue >= 18.5 && bmiValue < 25) bmiStatus = "Normal weight";
            else if (bmiValue >= 25 && bmiValue < 30) bmiStatus = "Overweight";
            else bmiStatus = "Obese";
            return { bmi: bmiValue, bmiStatus };
        }
        return { bmi: "", bmiStatus: "" };
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: "" }));
        
        if ((field === "height" || field === "weight") && formData.height && formData.weight) {
            const { bmi, bmiStatus } = calculateBMI(parseFloat(formData.height), parseFloat(formData.weight));
            setFormData(prev => ({ ...prev, bmi, bmiStatus }));
        }
    };

    const validatePhone = (number) => /^[6-9]\d{9}$/.test(number);

    const handlePhoneChange = (text) => {
        let value = text.replace(/\D/g, "").slice(0, 10);
        setPhoneNumber(value);
        handleInputChange("mobile", value);
        if (value.length === 10) setPhoneError(validatePhone(value) ? "" : "Enter valid Indian mobile number");
        else if (value.length > 0) setPhoneError("Mobile number must be 10 digits");
        else setPhoneError("");
    };

    const validateForm = () => {
        const errors = {};
        if (!formData.name?.trim()) errors.name = "Full name is required";
        if (!formData.email?.trim()) errors.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(formData.email)) errors.email = "Valid email required";
        if (!formData.dateOfBirth) errors.dateOfBirth = "Date of birth required";
        if (!formData.gender) errors.gender = "Gender required";
        if (!phoneNumber) errors.mobile = "Phone number required";
        else if (phoneNumber.length !== 10) errors.mobile = "Phone number must be 10 digits";
        else if (!validatePhone(phoneNumber)) errors.mobile = "Valid Indian mobile number required";
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const fetchProfileData = async () => {
        setLoading(true);
        try {
            const res = await getProfileStepDetails();
            if (res?.status) {
                const fields = res?.profile_completion?.steps?.personal?.fields || [];
                const fieldMap = {};
                fields.forEach(item => fieldMap[item.name] = item.value);
                
                setFormData({
                    title: fieldMap.title || "", name: fieldMap.name || "", gender: fieldMap.gender || "",
                    email: fieldMap.email || "", mobile: fieldMap.mobile || "", dateOfBirth: fieldMap.dateOfBirth || "",
                    age: fieldMap.age?.toString() || "", maritalStatus: fieldMap.maritalStatus || "",
                    bloodGroup: fieldMap.bloodGroup || "", education: fieldMap.education || "",
                    occupation: fieldMap.occupation || "", occupationalProfile: fieldMap.occupationalProfile || "",
                    country: fieldMap.country || "", state: fieldMap.state || "", city: fieldMap.city || "",
                    height: fieldMap.height?.toString() || "", weight: fieldMap.weight?.toString() || "",
                    bmi: fieldMap.bmi?.toString() || "", bmiStatus: ""
                });
                
                if (fieldMap.mobile) setPhoneNumber(fieldMap.mobile);
                if (fieldMap.dateOfBirth) {
                    const [year, month, day] = fieldMap.dateOfBirth.split("-");
                    setDateOfBirth(`${day}/${month}/${year}`);
                }
                if (fieldMap.height && fieldMap.weight) {
                    const { bmi, bmiStatus } = calculateBMI(parseFloat(fieldMap.height), parseFloat(fieldMap.weight));
                    setFormData(prev => ({ ...prev, bmi, bmiStatus }));
                }
                if (fieldMap.profilePicture && fieldMap.profilePicture !== "null") setProfileImage(fieldMap.profilePicture);
            }
        } catch (error) {
            Alert.alert("Error", "Failed to load profile data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!validateForm()) { Alert.alert("Error", "Please fill all required fields"); return; }
        setSaving(true);
        try {
            const response = await updateProfileStep("personal", {
                title: formData.title || null, name: formData.name || null, gender: formData.gender || null,
                email: formData.email || null, mobile: phoneNumber || null, dateOfBirth: formData.dateOfBirth || null,
                maritalStatus: formData.maritalStatus || null, bloodGroup: formData.bloodGroup || null,
                education: formData.education || null, occupation: formData.occupation || null,
                occupationalProfile: formData.occupationalProfile || null, country: formData.country || null,
                state: formData.state || null, city: formData.city || null,
                height: formData.height ? parseFloat(formData.height) : null,
                weight: formData.weight ? parseFloat(formData.weight) : null,
                profilePicture: profileImageFile || null
            });
            if (response?.status) {
                Alert.alert("Success", "Personal information saved!");
                router.push("/medicaldetail");
            } else Alert.alert("Error", response?.message || "Failed to save");
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') { Alert.alert("Permission needed"); return; }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true, aspect: [1, 1], quality: 0.8, base64: true,
        });
        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
            setProfileImageFile(result.assets[0].base64);
        }
    };

    useEffect(() => { fetchProfileData(); }, []);

    if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#58B86C" /></View>;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Personal Info</Text>
                    <View style={{ width: 34 }} />
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <View style={styles.progressWrap}>
                        <View style={styles.progressBg}><View style={[styles.progressFill, { width: "20%" }]} /></View>
                        <Text style={styles.stepText}>Step 1 of 5: Personal Details</Text>
                    </View>

                    <View style={styles.avatarWrap}>
                        <Image source={{ uri: profileImage || "https://i.pravatar.cc/120?img=47" }} style={styles.avatar} />
                        <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
                            <Ionicons name="camera" size={14} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.formArea}>
                        <Text style={styles.label}>Title</Text>
                        <TouchableOpacity style={styles.inputBox}>
                            <Text style={styles.inputText}>{formData.title || "Select Title"}</Text>
                            <Ionicons name="chevron-down" size={18} color="#888" />
                        </TouchableOpacity>

                        <Text style={styles.label}>Full Name *</Text>
                        <TextInput value={formData.name} onChangeText={(t) => handleInputChange("name", t)} style={[styles.input, formErrors.name && styles.inputError]} />
                        {formErrors.name && <Text style={styles.errorText}>{formErrors.name}</Text>}

                        <Text style={styles.label}>Email *</Text>
                        <TextInput value={formData.email} onChangeText={(t) => handleInputChange("email", t)} style={[styles.input, formErrors.email && styles.inputError]} keyboardType="email-address" autoCapitalize="none" />
                        {formErrors.email && <Text style={styles.errorText}>{formErrors.email}</Text>}

                        <Text style={styles.label}>Phone *</Text>
                        <View style={styles.phoneContainer}>
                            <View style={styles.countryCodeWrapper}>
                                <Text style={styles.countryCode}>+91</Text>
                            </View>
                            <TextInput value={phoneNumber} onChangeText={handlePhoneChange} style={[styles.phoneInput, (phoneError || formErrors.mobile) && styles.inputError]} keyboardType="phone-pad" maxLength={10} />
                        </View>
                        {(phoneError || formErrors.mobile) && <Text style={styles.errorText}>{phoneError || formErrors.mobile}</Text>}

                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Date of Birth *</Text>
                                <TouchableOpacity style={styles.inputBox} onPress={() => setShowDatePicker(!showDatePicker)}>
                                    <Text style={styles.inputText}>{dateOfBirth || "DD/MM/YYYY"}</Text>
                                    <Ionicons name="calendar-outline" size={18} color="#888" />
                                </TouchableOpacity>
                                {formErrors.dateOfBirth && <Text style={styles.errorText}>{formErrors.dateOfBirth}</Text>}
                            </View>
                            <View style={styles.half}>
                                <Text style={styles.label}>Gender *</Text>
                                <TouchableOpacity style={styles.inputBox}>
                                    <Text style={styles.inputText}>{formData.gender || "Select Gender"}</Text>
                                    <Ionicons name="chevron-down" size={18} color="#888" />
                                </TouchableOpacity>
                                {formErrors.gender && <Text style={styles.errorText}>{formErrors.gender}</Text>}
                            </View>
                        </View>

                        <Text style={styles.label}>Blood Group</Text>
                        <TouchableOpacity style={styles.inputBox}>
                            <Text style={styles.inputText}>{formData.bloodGroup || "Select Blood Group"}</Text>
                            <Ionicons name="chevron-down" size={18} color="#888" />
                        </TouchableOpacity>

                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Height (cm)</Text>
                                <TextInput value={formData.height} onChangeText={(t) => handleInputChange("height", t)} style={styles.input} keyboardType="numeric" />
                            </View>
                            <View style={styles.half}>
                                <Text style={styles.label}>Weight (kg)</Text>
                                <TextInput value={formData.weight} onChangeText={(t) => handleInputChange("weight", t)} style={styles.input} keyboardType="numeric" />
                            </View>
                        </View>

                        {formData.bmi ? <View style={styles.bmiContainer}><Text style={styles.bmiText}>BMI: {formData.bmi} ({formData.bmiStatus})</Text></View> : null}

                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                            <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                            {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default PersonalInfoScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: "#F8F8F8" },
    container: { flex: 1, backgroundColor: "#F8F8F8" },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
fixedHeader: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  zIndex: 10,
  height: STATUSBAR_HEIGHT + 50, 
  paddingTop: STATUSBAR_HEIGHT + 8, 
  paddingHorizontal: HORIZONTAL_PADDING,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  backgroundColor: "#F8F8F8",
},    backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },
scrollContent: {
  paddingTop: STATUSBAR_HEIGHT + 58, 
  paddingHorizontal: HORIZONTAL_PADDING,
  paddingBottom: 30,
},    progressWrap: { backgroundColor: "#F1F1F1", borderRadius: 18, padding: 16, marginBottom: 22 },
    progressBg: { height: 4, backgroundColor: "#DDD", borderRadius: 10, overflow: "hidden" },
    progressFill: { height: "100%", backgroundColor: "#58B86C", borderRadius: 10 },
    stepText: { marginTop: 10, fontSize: 11, color: "#999", textAlign: "center" },
    avatarWrap: { alignItems: "center", marginBottom: 24 },
    avatar: { width: 74, height: 74, borderRadius: 37 },
    cameraBtn: { position: "absolute", bottom: 0, right: "37%", backgroundColor: "#58B86C", width: 22, height: 22, borderRadius: 11, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
    label: { fontSize: 14, color: "#9A9A9A", marginBottom: 7, marginTop: 10, fontWeight: "500" },
    input: { height: 48, backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 14, fontSize: 15, color: "#111", borderWidth: 1, borderColor: "#ECECEC" },
    inputError: { borderColor: "#ff4444" },
    errorText: { color: "#ff4444", fontSize: 12, marginTop: 4 },
    row: { flexDirection: "row", justifyContent: "space-between" },
    half: { width: "48%" },
    inputBox: { height: 48, backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    inputText: { fontSize: 14, color: "#111" },
    phoneContainer: { 
        flexDirection: "row", 
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#ECECEC",
        borderRadius: 10,
        backgroundColor: "#fff",
        overflow: "hidden",
        height: 48,
    },
    countryCodeWrapper: {
        width: 50,
        height: "100%",
        backgroundColor: "#F5F5F5",
        justifyContent: "center",
        alignItems: "center",
        borderRightWidth: 1,
        borderRightColor: "#ECECEC",
    },
    countryCode: {
        fontSize: 14,
        fontWeight: "500",
        color: "#111",
        textAlign: "center",
        textAlignVertical: "center",
        includeFontPadding: false,
    },
    phoneInput: { 
        flex: 1, 
        height: "100%", 
        paddingHorizontal: 14, 
        fontSize: 15,
        borderWidth: 0,
        backgroundColor: "transparent",
    },
    bmiContainer: { backgroundColor: "#E8F5E9", padding: 12, borderRadius: 10, marginTop: 10 },
    bmiText: { fontSize: 14, color: "#2E7D32", fontWeight: "500", textAlign: "center" },
    saveBtn: { marginTop: 28, height: 52, borderRadius: 12, backgroundColor: "#58B86C", justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 6 },
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});