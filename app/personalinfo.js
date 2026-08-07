import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Image,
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
import { getHeaderHeight, getStatusBarHeight } from "../apis/statusBar";

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = getStatusBarHeight(); // iPhone: 44, Android: 30
const HEADER_HEIGHT = getHeaderHeight();

// ✅ AB: Platform-specific functions
const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};
// Dropdown options
const TITLE_OPTIONS = ["Mr.", "Ms.", "Mrs.", "Dr.", "Prof.", "Rev.", "Other"];
const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"];
const BLOOD_GROUP_OPTIONS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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

    // Dropdown states
    const [showTitleDropdown, setShowTitleDropdown] = useState(false);
    const [showGenderDropdown, setShowGenderDropdown] = useState(false);
    const [showBloodGroupDropdown, setShowBloodGroupDropdown] = useState(false);

    // Date picker state
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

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
                    setSelectedMonth(parseInt(month) - 1);
                    setSelectedYear(parseInt(year));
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

    // Date picker functions
    const getDaysInMonth = (month, year) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (month, year) => {
        return new Date(year, month, 1).getDay();
    };

    const calculateAge = (day, month, year) => {
        const today = new Date();
        const birthDate = new Date(year, month, day);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const isDateValid = (day, month, year) => {
        const today = new Date();
        const birthDate = new Date(year, month, day);
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age >= 8;
    };

    const handleDateSelect = (day) => {
        if (!isDateValid(day, selectedMonth, selectedYear)) {
            Alert.alert("Invalid Date", "Age must be at least 8 years");
            return;
        }

        const formattedDate = `${day.toString().padStart(2, '0')}/${(selectedMonth + 1).toString().padStart(2, '0')}/${selectedYear}`;
        setDateOfBirth(formattedDate);
        const age = calculateAge(day, selectedMonth, selectedYear);
        const apiDate = `${selectedYear}-${(selectedMonth + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
        setFormData(prev => ({ ...prev, dateOfBirth: apiDate, age: age.toString() }));
        setShowDatePicker(false);
        if (formErrors.dateOfBirth) {
            setFormErrors(prev => ({ ...prev, dateOfBirth: "" }));
        }
    };

    const handlePrevMonth = () => {
        if (selectedMonth === 0) {
            setSelectedMonth(11);
            setSelectedYear(selectedYear - 1);
        } else {
            setSelectedMonth(selectedMonth - 1);
        }
    };

    const handleNextMonth = () => {
        if (selectedMonth === 11) {
            setSelectedMonth(0);
            setSelectedYear(selectedYear + 1);
        } else {
            setSelectedMonth(selectedMonth + 1);
        }
    };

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

    // Date Picker Modal
    const DatePickerModal = ({ visible, onClose }) => {
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];

        const renderCalendar = () => {
            const daysInMonth = getDaysInMonth(selectedMonth, selectedYear);
            const firstDay = getFirstDayOfMonth(selectedMonth, selectedYear);
            const days = [];

            for (let i = 0; i < firstDay; i++) {
                days.push(<View key={`empty-${i}`} style={styles.calendarEmptyDay} />);
            }

            for (let day = 1; day <= daysInMonth; day++) {
                const currentDate = `${day.toString().padStart(2, '0')}/${(selectedMonth + 1).toString().padStart(2, '0')}/${selectedYear}`;
                const isSelected = dateOfBirth === currentDate;
                const isValid = isDateValid(day, selectedMonth, selectedYear);

                days.push(
                    <TouchableOpacity
                        key={day}
                        onPress={() => handleDateSelect(day)}
                        disabled={!isValid}
                        style={[
                            styles.calendarDay,
                            !isValid && styles.calendarDayDisabled,
                            isSelected && styles.calendarDaySelected,
                        ]}
                    >
                        <Text style={[
                            styles.calendarDayText,
                            isSelected && styles.calendarDayTextSelected,
                            !isValid && styles.calendarDayTextDisabled,
                        ]}>
                            {day}
                        </Text>
                    </TouchableOpacity>
                );
            }

            return days;
        };

        return (
            <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={onClose}
            >
                <TouchableWithoutFeedback onPress={onClose}>
                    <View style={styles.dropdownOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.datePickerModal}>
                                <View style={styles.dropdownHeader}>
                                    <Text style={styles.dropdownHeaderTitle}>Select Date of Birth</Text>
                                    <TouchableOpacity onPress={onClose}>
                                        <Ionicons name="close" size={24} color="#666" />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.datePickerHeader}>
                                    <TouchableOpacity onPress={handlePrevMonth} style={styles.dateNavButton}>
                                        <Ionicons name="chevron-back" size={20} color="#24312d" />
                                    </TouchableOpacity>
                                    <Text style={styles.datePickerMonthText}>
                                        {months[selectedMonth]} {selectedYear}
                                    </Text>
                                    <TouchableOpacity onPress={handleNextMonth} style={styles.dateNavButton}>
                                        <Ionicons name="chevron-forward" size={20} color="#24312d" />
                                    </TouchableOpacity>
                                </View>

                                <View style={styles.calendarWeekdays}>
                                    {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map(day => (
                                        <Text key={day} style={styles.calendarWeekdayText}>{day}</Text>
                                    ))}
                                </View>

                                <View style={styles.calendarGrid}>
                                    {renderCalendar()}
                                </View>

                                <Text style={styles.calendarNote}>* Age must be at least 8 years</Text>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        );
    };

    useEffect(() => { fetchProfileData(); }, []);

    if (loading) return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#58B86C" />
        </View>
    );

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

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.progressWrap}>
                        <View style={styles.progressBg}>
                            <View style={[styles.progressFill, { width: "20%" }]} />
                        </View>
                        <Text style={styles.stepText}>Step 1 of 5: Personal Details</Text>
                    </View>

                    <View style={styles.avatarWrap}>
                        <Image
                            source={{ uri: profileImage || "https://i.pravatar.cc/120?img=47" }}
                            style={styles.avatar}
                        />
                        <TouchableOpacity style={styles.cameraBtn} onPress={pickImage}>
                            <Ionicons name="camera" size={14} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.formArea}>
                        {/* Title Dropdown */}
                        <Text style={styles.label}>Title</Text>
                        <TouchableOpacity
                            style={styles.inputBox}
                            onPress={() => setShowTitleDropdown(true)}
                        >
                            <Text style={[styles.inputText, !formData.title && styles.placeholderText]}>
                                {formData.title || "Select Title"}
                            </Text>
                            <Ionicons name="chevron-down" size={18} color="#888" />
                        </TouchableOpacity>

                        <Text style={styles.label}>Full Name *</Text>
                        <Text style={styles.label}>Full Name *</Text>
                        <TextInput
                            value={formData.name}
                            onChangeText={(t) => handleInputChange("name", t)}
                            editable={!formData.name}  // ← Add this
                            style={[
                                styles.input,
                                formErrors.name && styles.inputError,
                                formData.name && styles.inputDisabled  // ← Add this
                            ]}
                        />
                        {formErrors.name && <Text style={styles.errorText}>{formErrors.name}</Text>}

                        <Text style={styles.label}>Email *</Text>
                        <TextInput
                            value={formData.email}
                            onChangeText={(t) => handleInputChange("email", t)}
                            editable={!formData.email}  // ← Add this
                            style={[
                                styles.input,
                                formErrors.email && styles.inputError,
                                formData.email && styles.inputDisabled  // ← Add this
                            ]}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                        {formErrors.email && <Text style={styles.errorText}>{formErrors.email}</Text>}

                        <Text style={styles.label}>Phone *</Text>
                        <View style={styles.phoneContainer}>
                            <View style={styles.countryCodeWrapper}>
                                <Text style={styles.countryCode}>+91</Text>
                            </View>
                            <TextInput
                                value={phoneNumber}
                                onChangeText={handlePhoneChange}
                                editable={!phoneNumber}  // ← Add this
                                style={[
                                    styles.phoneInput,
                                    (phoneError || formErrors.mobile) && styles.inputError,
                                    phoneNumber && styles.inputDisabled  // ← Add this
                                ]}
                                keyboardType="phone-pad"
                                maxLength={10}
                            />
                        </View>
                        {(phoneError || formErrors.mobile) && <Text style={styles.errorText}>{phoneError || formErrors.mobile}</Text>}

                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Date of Birth *</Text>
                                <TouchableOpacity
                                    style={styles.inputBox}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Text style={[styles.inputText, !dateOfBirth && styles.placeholderText]}>
                                        {dateOfBirth || "DD/MM/YYYY"}
                                    </Text>
                                    <Ionicons name="calendar-outline" size={18} color="#888" />
                                </TouchableOpacity>
                                {formErrors.dateOfBirth && <Text style={styles.errorText}>{formErrors.dateOfBirth}</Text>}
                            </View>
                            <View style={styles.half}>
                                <Text style={styles.label}>Gender *</Text>
                                <TouchableOpacity
                                    style={[
                                        styles.inputBox,
                                        formErrors.gender && styles.inputError,
                                        formData.gender && styles.inputDisabled  // ← Add this
                                    ]}
                                    onPress={() => !formData.gender && setShowGenderDropdown(true)}  // ← Change this
                                    disabled={!!formData.gender}  // ← Add this
                                >
                                    <Text style={[styles.inputText, !formData.gender && styles.placeholderText]}>
                                        {formData.gender || "Select Gender"}
                                    </Text>
                                    {!formData.gender && <Ionicons name="chevron-down" size={18} color="#888" />}  {/* Hide chevron when disabled */}
                                </TouchableOpacity>
                                {formErrors.gender && <Text style={styles.errorText}>{formErrors.gender}</Text>}
                            </View>
                        </View>

                        <Text style={styles.label}>Blood Group</Text>
                        <TouchableOpacity
                            style={styles.inputBox}
                            onPress={() => setShowBloodGroupDropdown(true)}
                        >
                            <Text style={[styles.inputText, !formData.bloodGroup && styles.placeholderText]}>
                                {formData.bloodGroup || "Select Blood Group"}
                            </Text>
                            <Ionicons name="chevron-down" size={18} color="#888" />
                        </TouchableOpacity>

                        <View style={styles.row}>
                            <View style={styles.half}>
                                <Text style={styles.label}>Height (cm)</Text>
                                <TextInput
                                    value={formData.height}
                                    onChangeText={(t) => handleInputChange("height", t)}
                                    style={styles.input}
                                    keyboardType="numeric"
                                />
                            </View>
                            <View style={styles.half}>
                                <Text style={styles.label}>Weight (kg)</Text>
                                <TextInput
                                    value={formData.weight}
                                    onChangeText={(t) => handleInputChange("weight", t)}
                                    style={styles.input}
                                    keyboardType="numeric"
                                />
                            </View>
                        </View>

                        {formData.bmi ? (
                            <View style={styles.bmiContainer}>
                                <Text style={styles.bmiText}>BMI: {formData.bmi} ({formData.bmiStatus})</Text>
                            </View>
                        ) : null}

                        {/* Save Button - Moved Up */}
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                            <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                            {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                        </TouchableOpacity>

                        {/* Extra space at bottom */}
                        <View style={styles.bottomSpacer} />
                    </View>
                </ScrollView>

                {/* Dropdown Modals */}
                <DropdownModal
                    visible={showTitleDropdown}
                    onClose={() => setShowTitleDropdown(false)}
                    data={TITLE_OPTIONS}
                    onSelect={(item) => handleInputChange("title", item)}
                    title="Title"
                    selectedValue={formData.title}
                />

                <DropdownModal
                    visible={showGenderDropdown}
                    onClose={() => setShowGenderDropdown(false)}
                    data={GENDER_OPTIONS}
                    onSelect={(item) => handleInputChange("gender", item)}
                    title="Gender"
                    selectedValue={formData.gender}
                />

                <DropdownModal
                    visible={showBloodGroupDropdown}
                    onClose={() => setShowBloodGroupDropdown(false)}
                    data={BLOOD_GROUP_OPTIONS}
                    onSelect={(item) => handleInputChange("bloodGroup", item)}
                    title="Blood Group"
                    selectedValue={formData.bloodGroup}
                />

                {/* Date Picker Modal */}
                <DatePickerModal
                    visible={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                />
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
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F8F8F8",
    },
    backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },
    scrollContent: {
        paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingBottom: 10,
    },
    progressWrap: { backgroundColor: "#F1F1F1", borderRadius: 18, padding: 16, marginBottom: 22 },
    progressBg: { height: 4, backgroundColor: "#DDD", borderRadius: 10, overflow: "hidden" },
    progressFill: { height: "100%", backgroundColor: "#58B86C", borderRadius: 10 },
    stepText: { marginTop: 10, fontSize: 11, color: "#999", textAlign: "center" },
    avatarWrap: { alignItems: "center", marginBottom: 24 },
    avatar: { width: 74, height: 74, borderRadius: 37 },
    cameraBtn: { position: "absolute", bottom: 0, right: "37%", backgroundColor: "#58B86C", width: 22, height: 22, borderRadius: 11, justifyContent: "center", alignItems: "center", borderWidth: 2, borderColor: "#fff" },
    formArea: { paddingBottom: 10 },
    label: { fontSize: 14, color: "#9A9A9A", marginBottom: 7, marginTop: 10, fontWeight: "500" },
    input: { height: 48, backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 14, fontSize: 15, color: "#111", borderWidth: 1, borderColor: "#ECECEC" },
    inputError: { borderColor: "#ff4444" },
    errorText: { color: "#ff4444", fontSize: 12, marginTop: 4 },
    row: { flexDirection: "row", justifyContent: "space-between" },
    half: { width: "48%" },
    inputBox: { height: 48, backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    inputText: { fontSize: 14, color: "#111" },
    placeholderText: { color: "#999" },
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
    saveBtn: {
        marginTop: 20,
        height: 52,
        borderRadius: 12,
        backgroundColor: "#58B86C",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 6,
        shadowColor: "#58B86C",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: 20,

    },
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
    bottomSpacer: { height: 30 },

    // Dropdown styles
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

    // Date picker styles
    datePickerModal: {
        backgroundColor: "#fff",
        borderRadius: 20,
        width: width - 40,
        padding: 20,
    },
    datePickerHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 15,
    },
    dateNavButton: {
        padding: 8,
    },
    datePickerMonthText: {
        fontSize: 16,
        fontWeight: "600",
        color: "#24312D",
    },
    calendarWeekdays: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginBottom: 10,
    },
    calendarWeekdayText: {
        fontSize: 12,
        color: "#999",
        fontWeight: "500",
        width: 30,
        textAlign: "center",
    },
    calendarGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        marginBottom: 10,
    },
    calendarDay: {
        width: 30,
        height: 30,
        justifyContent: "center",
        alignItems: "center",
        margin: 2,
        borderRadius: 15,
    },
    calendarDayDisabled: {
        opacity: 0.3,
    },
    calendarDaySelected: {
        backgroundColor: "#58B86C",
    },
    calendarDayText: {
        fontSize: 13,
        color: "#24312D",
    },
    calendarDayTextSelected: {
        color: "#fff",
        fontWeight: "600",
    },
    calendarDayTextDisabled: {
        color: "#ccc",
    },
    calendarEmptyDay: {
        width: 30,
        height: 30,
        margin: 2,
    },
    calendarNote: {
        textAlign: "center",
        fontSize: 11,
        color: "#999",
        marginTop: 10,
        borderTopWidth: 1,
        borderTopColor: "#ECECEC",
        paddingTop: 10,
    },
});