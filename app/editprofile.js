import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { memo, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Image,
    Modal,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View
} from "react-native";
import { getUserProfile, updateUserProfile } from "../apis/api";
import { useToast } from "../components/contexts/ToastContext";
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const { width, height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const InputField = memo(
    ({ label, value, onChangeText, placeholder, keyboardType = "default", editable = true, error, required }) => {
        return (
            <View style={styles.inputContainer}>
                <View style={styles.labelContainer}>
                    <Text style={styles.inputLabel}>{label}</Text>
                    {required && <Text style={styles.requiredStar}>*</Text>}
                </View>
                <TextInput
                    style={[styles.input, !editable && styles.disabledInput, error && styles.inputError]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor="#999"
                    keyboardType={keyboardType}
                    editable={editable}
                    autoCorrect={false}
                    autoCapitalize="words"
                />
                {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>
        );
    }
);

const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return STATUSBAR_HEIGHT + 0; 
  } else {
    return STATUSBAR_HEIGHT + 70; 
  }
};
const EditProfileScreen = () => {
    const router = useRouter();
    const { showToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [isExistingUser, setIsExistingUser] = useState(false);
    const [errors, setErrors] = useState({});

    const [userData, setUserData] = useState({
        name: "",
        phone: "",
        email: "",
        age: "",
        gender: "",
        height: "",
        weight: "",
        dateOfBirth: "",
    });

    const [showGenderModal, setShowGenderModal] = useState(false);
    const [showHealthGoalModal, setShowHealthGoalModal] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [datePickerDate, setDatePickerDate] = useState(new Date());
    const [diet, setDiet] = useState("");
    const [selectedHealthGoals, setSelectedHealthGoals] = useState([]);
    const [allergies, setAllergies] = useState("");
    const [profileImage, setProfileImage] = useState(null);
    const [originalProfileImage, setOriginalProfileImage] = useState(null);
    const [imageChanged, setImageChanged] = useState(false);

    const dietaryOptions = [
        "Vegetarian",
        "Non-Vegetarian",
        "Eggetarian",
        "Vegan",
        "Jain",
        "Can eat fish"
    ];

    const healthGoalOptions = [
        "Weight Loss",
        "Weight Gain",
        "Maintain steady weight",
        "Reduce Fat Percentage",
        "Gain Muscle Mass",
        "Improve Cardiovascular Fitness (Stamina)",
        "Sport Specific Conditioning",
        "Postural Correction",
        "Improve Flexibility",
        "Overall Wellness",
        "To Prevent Diseases in Future",
        "To Manage Existing Conditions"
    ];

    useEffect(() => {
        fetchProfileData();
    }, []);

    const fetchProfileData = async () => {
        try {
            setFetchLoading(true);
            const response = await getUserProfile();

            if (response && response.status === true) {
                const data = response.data;

                const hasData = data.user?.name || data.gender || data.height || data.weight;
                setIsExistingUser(!!hasData);

                let formattedDate = "";
                if (data.dateOfBirth) {
                    const date = new Date(data.dateOfBirth);
                    formattedDate = formatDateForDisplay(date);
                    setDatePickerDate(new Date(data.dateOfBirth));
                }

                let age = "";
                if (data.dateOfBirth) {
                    age = calculateAge(data.dateOfBirth).toString();
                }

                setUserData({
                    name: data.user?.name || "",
                    phone: data.user?.phone || "",
                    email: data.user?.email || "",
                    age: age,
                    gender: data.gender || "",
                    height: data.height ? data.height.toString() : "",
                    weight: data.weight ? data.weight.toString() : "",
                    dateOfBirth: formattedDate,
                });

                setDiet(data.dietaryPreference || "");

                if (data.healthGoals) {
                    if (Array.isArray(data.healthGoals)) {
                        setSelectedHealthGoals(data.healthGoals);
                    } else if (typeof data.healthGoals === 'string') {
                        setSelectedHealthGoals(data.healthGoals.split(',').map(g => g.trim()));
                    }
                }

                setAllergies(data.allergiesDetails || "");

                if (data.user?.profile_img) {
                    setOriginalProfileImage(data.user.profile_img);
                }
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
            showToast("Failed to load profile data", "error");
        } finally {
            setFetchLoading(false);
        }
    };

    const calculateAge = (dateOfBirth) => {
        if (!dateOfBirth) return "";

        try {
            const birthDate = new Date(dateOfBirth);
            const today = new Date();

            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }

            return age;
        } catch (error) {
            return "";
        }
    };

    const formatDateForDisplay = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const handleDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDatePickerDate(selectedDate);
            const formattedDate = formatDateForDisplay(selectedDate);
            const age = calculateAge(formattedDate).toString();

            setUserData({
                ...userData,
                dateOfBirth: formattedDate,
                age: age
            });

            if (errors.dateOfBirth) {
                setErrors(prev => ({ ...prev, dateOfBirth: null }));
            }
        }
    };

    const isNewUserProfileComplete = () => {
        return (
            userData.name.trim() !== "" &&
            userData.email.trim() !== "" &&
            userData.gender !== "" &&
            userData.dateOfBirth !== "" &&
            userData.height !== "" &&
            parseFloat(userData.height) > 0 &&
            userData.weight !== "" &&
            parseFloat(userData.weight) > 0 &&
            diet !== "" &&
            selectedHealthGoals.length > 0
        );
    };

    const toggleHealthGoal = (goal) => {
        setSelectedHealthGoals(prev => {
            if (prev.includes(goal)) {
                return prev.filter(g => g !== goal);
            } else {
                return [...prev, goal];
            }
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!userData.name.trim()) {
            newErrors.name = "Full name is required";
        }

        if (!userData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
            newErrors.email = "Email is invalid";
        }

        if (!isExistingUser) {
            if (!userData.gender) {
                newErrors.gender = "Gender is required";
            }

            if (!userData.dateOfBirth) {
                newErrors.dateOfBirth = "Date of birth is required";
            }

            if (!userData.height) {
                newErrors.height = "Height is required";
            } else if (isNaN(userData.height) || parseFloat(userData.height) <= 0) {
                newErrors.height = "Please enter a valid height";
            }

            if (!userData.weight) {
                newErrors.weight = "Weight is required";
            } else if (isNaN(userData.weight) || parseFloat(userData.weight) <= 0) {
                newErrors.weight = "Please enter a valid weight";
            }

            if (!diet) {
                newErrors.diet = "Dietary preference is required";
            }

            if (selectedHealthGoals.length === 0) {
                newErrors.healthGoals = "Please select at least one health goal";
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleBackPress = () => {
        if (isExistingUser) {
            router.push("/profile");
        } else {
            if (isNewUserProfileComplete()) {
                router.push("/profile");
            } else {
                Alert.alert(
                    "Complete Profile",
                    "Please complete your profile before going back",
                    [{ text: "OK" }]
                );
            }
        }
    };

    const handleUpdate = async () => {
        if (!validateForm()) {
            showToast("Please fill in all required fields", "error");
            return;
        }

        try {
            setLoading(true);

            const formData = new FormData();

            formData.append("name", userData.name || "");
            formData.append("gender", userData.gender || "");
            formData.append("email", userData.email || "");
            formData.append("dateOfBirth", userData.dateOfBirth || "");
            formData.append("height", userData.height ? parseFloat(userData.height) : "");
            formData.append("weight", userData.weight ? parseFloat(userData.weight) : "");
            formData.append("dietaryPreference", diet || "");

            if (selectedHealthGoals.length > 0) {
                formData.append("healthGoals", selectedHealthGoals.join(', '));
            } else {
                formData.append("healthGoals", "");
            }

            if (allergies && allergies.trim() !== "") {
                formData.append("allergies", true);
                formData.append("allergiesDetails", allergies);
            } else {
                formData.append("allergies", false);
                formData.append("allergiesDetails", "");
            }

            if (imageChanged && profileImage?.dataUrl) {
                formData.append("profilePicture1", profileImage.dataUrl);
            }

            const response = await updateUserProfile(formData);

            if (response && response.status === true) {
                showToast("Profile updated successfully!", "success");
                router.replace("/home");
            } else {
                showToast(response?.message || "Failed to update profile", "error");
            }
        } catch (error) {
            console.error("Update profile error:", error);
            showToast(error.message || "Error updating profile", "error");
        } finally {
            setLoading(false);
        }
    };

    // const pickImage = async () => {
    //     const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    //     if (status !== "granted") {
    //         Alert.alert("Permission required", "Please allow photo access");
    //         return;
    //     }

    //     const result = await ImagePicker.launchImageLibraryAsync({
    //         mediaTypes: ImagePicker.MediaTypeOptions.Images,
    //         allowsEditing: true,
    //         aspect: [1, 1],
    //         quality: 0.5, 
    //         base64: true, 
    //     });

    //     if (!result.canceled) {
    //         const asset = result.assets[0];

    //         const dataUrl = `data:${asset.mimeType || 'image/jpeg'};base64,${asset.base64}`;

    //         setProfileImage({
    //             uri: asset.uri,
    //             dataUrl: dataUrl,
    //             base64: asset.base64 
    //         });
    //         setImageChanged(true);
    //     }
    // };
const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,  
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.5,
    base64: true,
  });

  if (!result.canceled) {
    const asset = result.assets[0];
    const dataUrl = `data:${asset.mimeType || "image/jpeg"};base64,${asset.base64}`;
    setProfileImage({
      uri: asset.uri,
      dataUrl,
      base64: asset.base64,
    });
    setImageChanged(true);
  }
};
    const genders = ["Male", "Female", "Other", "Prefer not to say"];

    if (fetchLoading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#16A34A" />
                    <Text style={styles.loadingText}>Loading profile...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={handleBackPress}
                    style={[
                        styles.backButton,
                        !isExistingUser && !isNewUserProfileComplete() && styles.disabledBackButton
                    ]}
                    disabled={!isExistingUser && !isNewUserProfileComplete()}
                >
                    <Ionicons
                        name="arrow-back"
                        size={24}
                        color={!isExistingUser && !isNewUserProfileComplete() ? "#999" : "#111"}
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Profile</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.avatarSection}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatarWrapper}>
                            {profileImage?.uri || originalProfileImage ? (
                                <Image
                                    source={{
                                        uri: profileImage?.uri || originalProfileImage
                                    }}
                                    style={styles.profileAvatar}
                                />
                            ) : (
                                <View style={[styles.profileAvatar, styles.placeholderAvatar]}>
                                    <Ionicons name="person" size={50} color="#999" />
                                </View>
                            )}
                        </View>
                        <TouchableOpacity style={styles.cameraButton} onPress={pickImage}>
                            <Ionicons name="camera" size={20} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.changePhotoText} onPress={pickImage}>Change Photo</Text>
                </View>

                <Text style={styles.sectionTitle}>PERSONAL DETAILS</Text>
                <View style={styles.card}>
                    <InputField
                        label="Full Name"
                        value={userData.name}
                        onChangeText={(text) => {
                            setUserData({ ...userData, name: text });
                            if (errors.name) setErrors(prev => ({ ...prev, name: null }));
                        }}
                        placeholder="Enter your full name"
                        required={true}
                        error={errors.name}
                    />

                    <InputField
                        label="Email Address"
                        value={userData.email}
                        onChangeText={(text) => {
                            setUserData({ ...userData, email: text });
                            if (errors.email) setErrors(prev => ({ ...prev, email: null }));
                        }}
                        placeholder="Enter your email"
                        keyboardType="email-address"
                        required={true}
                        error={errors.email}
                    />

                    <InputField
                        label="Phone Number"
                        value={userData.phone}
                        onChangeText={(text) => setUserData({ ...userData, phone: text })}
                        placeholder="Enter your phone number"
                        keyboardType="phone-pad"
                        editable={false}
                        required={true}
                    />

                    <View style={styles.rowContainer}>
                        <View style={styles.halfInputContainer}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.inputLabel}>Date of Birth</Text>
                                <Text style={styles.requiredStar}>*</Text>
                            </View>
                            <TouchableOpacity
                                style={[
                                    styles.selectInput,
                                    errors.dateOfBirth && styles.inputError
                                ]}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Text style={userData.dateOfBirth ? styles.selectText : styles.placeholderText}>
                                    {userData.dateOfBirth || "Select DOB"}
                                </Text>
                                <Ionicons name="calendar-outline" size={20} color="#666" />
                            </TouchableOpacity>
                            {errors.dateOfBirth ? (
                                <Text style={styles.errorText}>{errors.dateOfBirth}</Text>
                            ) : null}
                        </View>

                        <View style={[styles.halfInputContainer, styles.genderContainer]}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.inputLabel}>Age</Text>
                                <Text style={styles.requiredStar}>*</Text>  
                            </View>
                            <TextInput
                                style={[styles.input, styles.disabledInput]}
                                value={userData.age}
                                placeholder="Age"
                                keyboardType="number-pad"
                                editable={false}
                            />
                        </View>
                    </View>

                    <View style={styles.rowContainer}>
                        <View style={styles.halfInputContainer}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.inputLabel}>Gender</Text>
                                <Text style={styles.requiredStar}>*</Text>
                            </View>
                            <TouchableOpacity
                                style={[
                                    styles.selectInput,
                                    errors.gender && styles.inputError
                                ]}
                                onPress={() => setShowGenderModal(true)}
                            >
                                <Text style={userData.gender ? styles.selectText : styles.placeholderText}>
                                    {userData.gender || "Select Gender"}
                                </Text>
                                <Ionicons name="chevron-down" size={20} color="#666" />
                            </TouchableOpacity>
                            {errors.gender ? (
                                <Text style={styles.errorText}>{errors.gender}</Text>
                            ) : null}
                        </View>
                    </View>
                </View>

                <Text style={styles.sectionTitle}>HEALTH & WELLNESS</Text>
                <View style={styles.card}>
                    <View style={styles.rowContainer}>
                        <View style={styles.halfInputContainer}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.inputLabel}>Height (cm)</Text>
                                <Text style={styles.requiredStar}>*</Text>
                            </View>
                            <TextInput
                                style={[styles.input, errors.height && styles.inputError]}
                                value={userData.height}
                                onChangeText={(text) => {
                                    setUserData({ ...userData, height: text });
                                    if (errors.height) setErrors(prev => ({ ...prev, height: null }));
                                }}
                                placeholder="Height"
                                keyboardType="number-pad"
                            />
                            {errors.height ? (
                                <Text style={styles.errorText}>{errors.height}</Text>
                            ) : null}
                        </View>

                        <View style={[styles.halfInputContainer, styles.genderContainer]}>
                            <View style={styles.labelContainer}>
                                <Text style={styles.inputLabel}>Weight (kg)</Text>
                                <Text style={styles.requiredStar}>*</Text>
                            </View>
                            <TextInput
                                style={[styles.input, errors.weight && styles.inputError]}
                                value={userData.weight}
                                onChangeText={(text) => {
                                    setUserData({ ...userData, weight: text });
                                    if (errors.weight) setErrors(prev => ({ ...prev, weight: null }));
                                }}
                                placeholder="Weight"
                                keyboardType="number-pad"
                            />
                            {errors.weight ? (
                                <Text style={styles.errorText}>{errors.weight}</Text>
                            ) : null}
                        </View>
                    </View>

                    <View style={styles.dietaryContainer}>
                        <View style={styles.labelContainer}>
                            <Text style={styles.inputLabel}>Dietary Preference</Text>
                            <Text style={styles.requiredStar}>*</Text>
                        </View>
                        <View style={styles.chipRow}>
                            {dietaryOptions.map((item) => (
                                <TouchableOpacity
                                    key={item}
                                    style={[
                                        styles.chip,
                                        diet === item && styles.chipActive,
                                    ]}
                                    onPress={() => {
                                        setDiet(item);
                                        if (errors.diet) setErrors(prev => ({ ...prev, diet: null }));
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.chipText,
                                            diet === item && styles.chipTextActive,
                                        ]}
                                    >
                                        {item}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        {errors.diet ? (
                            <Text style={styles.errorText}>{errors.diet}</Text>
                        ) : null}
                    </View>

                    <View style={{ marginTop: 20 }}>
                        <View style={styles.labelContainer}>
                            <Text style={styles.inputLabel}>Health Goals (Select multiple)</Text>
                            <Text style={styles.requiredStar}>*</Text>
                        </View>
                        <TouchableOpacity
                            style={[
                                styles.selectInput,
                                errors.healthGoals && styles.inputError
                            ]}
                            onPress={() => setShowHealthGoalModal(true)}
                        >
                            <Text style={selectedHealthGoals.length > 0 ? styles.selectText : styles.placeholderText} numberOfLines={1}>
                                {selectedHealthGoals.length > 0
                                    ? `${selectedHealthGoals.length} goal(s) selected`
                                    : "Select Health Goals"}
                            </Text>
                            <Ionicons name="chevron-down" size={20} color="#666" />
                        </TouchableOpacity>
                        {errors.healthGoals ? (
                            <Text style={styles.errorText}>{errors.healthGoals}</Text>
                        ) : null}

                        {selectedHealthGoals.length > 0 && (
                            <View style={styles.selectedGoalsContainer}>
                                {selectedHealthGoals.map((goal) => (
                                    <View key={goal} style={styles.selectedGoalChip}>
                                        <Text style={styles.selectedGoalText}>{goal}</Text>
                                        <TouchableOpacity onPress={() => toggleHealthGoal(goal)}>
                                            <Ionicons name="close-circle" size={18} color="#999" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                    <View style={{ marginTop: 20 }}>
                        <View style={styles.labelContainer}>
                            <Text style={styles.inputLabel}>Allergies (Optional)</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            placeholder="e.g. Peanuts, Gluten"
                            placeholderTextColor="#999"
                            value={allergies}
                            onChangeText={setAllergies}
                        />
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.saveButton, loading && styles.disabledButton]}
                    onPress={handleUpdate}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                        <Text style={styles.saveButtonText}>
                            {isExistingUser ? "Save Changes" : "Complete Profile"}
                        </Text>
                    )}
                </TouchableOpacity>
            </ScrollView>

            {showDatePicker && (
                <DateTimePicker
                    value={datePickerDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                />
            )}

            <Modal
                visible={showGenderModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowGenderModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowGenderModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={styles.modalContent}>
                                <Text style={styles.modalTitle}>Select Gender</Text>
                                {genders.map((gender) => (
                                    <TouchableOpacity
                                        key={gender}
                                        style={styles.modalOption}
                                        onPress={() => {
                                            setUserData({ ...userData, gender });
                                            setShowGenderModal(false);
                                            if (errors.gender) setErrors(prev => ({ ...prev, gender: null }));
                                        }}
                                    >
                                        <Text style={[
                                            styles.modalOptionText,
                                            userData.gender === gender && styles.selectedOptionText
                                        ]}>
                                            {gender}
                                        </Text>
                                        {userData.gender === gender && (
                                            <Ionicons name="checkmark" size={20} color="#16A34A" />
                                        )}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <Modal
                visible={showHealthGoalModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowHealthGoalModal(false)}
            >
                <TouchableWithoutFeedback onPress={() => setShowHealthGoalModal(false)}>
                    <View style={styles.modalOverlay}>
                        <TouchableWithoutFeedback>
                            <View style={[styles.modalContent, styles.healthGoalModal]}>
                                <Text style={styles.modalTitle}>Select Health Goals</Text>
                                <Text style={styles.modalSubtitle}>(Multiple selection allowed)</Text>

                                <ScrollView style={styles.modalScrollView}>
                                    {healthGoalOptions.map((goal) => (
                                        <TouchableOpacity
                                            key={goal}
                                            style={styles.modalOption}
                                            onPress={() => toggleHealthGoal(goal)}
                                        >
                                            <Text style={[
                                                styles.modalOptionText,
                                                selectedHealthGoals.includes(goal) && styles.selectedOptionText
                                            ]}>
                                                {goal}
                                            </Text>
                                            {selectedHealthGoals.includes(goal) && (
                                                <Ionicons name="checkmark-circle" size={24} color="#16A34A" />
                                            )}
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>

                                <TouchableOpacity
                                    style={styles.doneButton}
                                    onPress={() => {
                                        setShowHealthGoalModal(false);
                                        if (errors.healthGoals && selectedHealthGoals.length > 0) {
                                            setErrors(prev => ({ ...prev, healthGoals: null }));
                                        }
                                    }}
                                >
                                    <Text style={styles.doneButtonText}>Done</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableWithoutFeedback>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>
        </SafeAreaView>
    );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#FFF",
    },
scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getScrollPaddingTop(), // ✅ Platform ke hisaab se
    paddingBottom: 30,
},
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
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
    paddingBottom: 15,
    backgroundColor: "#FFF",
    borderBottomColor: '#F0F0F0',
},
  backButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#f6fbf9",
    alignItems: "center",
    justifyContent: "center",
},
    disabledBackButton: {
        backgroundColor: "#f0f0f0",
    },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#111",
    flex: 1,
    textAlign: "center",
},
headerRight: {
    width: 34, 
},
    avatarSection: {
        alignItems: "center",
        marginBottom: 30,
    },
    avatarContainer: {
        position: "relative",
        marginBottom: 10,
        width: 120,
        height: 120,
    },
    avatarWrapper: {
        width: "100%",
        height: "100%",
        borderRadius: 60,
        borderWidth: 2,
        borderColor: "#16A34A",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        overflow: "hidden",
        backgroundColor: "#f0f0f0",
    },
    profileAvatar: {
        width: "100%",
        height: "100%",
    },
    placeholderAvatar: {
        backgroundColor: "#f0f0f0",
        justifyContent: "center",
        alignItems: "center",
    },
    cameraButton: {
        position: "absolute",
        bottom: 0,
        right: 0,
        backgroundColor: "#16A34A",
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: "center",
        justifyContent: "center",
        borderWidth: 3,
        borderColor: "#FFF",
        zIndex: 10,
    },
    changePhotoText: {
        fontSize: 14,
        color: "#16A34A",
        fontWeight: "600",
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0f1724",
        marginBottom: 12,
        marginTop: 10,
    },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        paddingVertical: 20,
        marginBottom: 10,
    },
    inputContainer: {
        marginBottom: 20,
    },
    labelContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 6,
    },
    inputLabel: {
        fontSize: 14,
        color: "#666",
        fontWeight: "500",
    },
    inputLabels: {
        fontSize: 14,
        color: "#666",
        fontWeight: "500",
        marginBottom: 6,
    },
    requiredStar: {
        color: "#FF3B30",
        fontSize: 14,
        marginLeft: 4,
    },
    input: {
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: 6,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: "#111",
        backgroundColor: "#f6fbf9",
    },
    disabledInput: {
        backgroundColor: "#F5F5F5",
        color: "#888",
    },
    inputError: {
        borderColor: "#FF3B30",
    },
    errorText: {
        color: "#FF3B30",
        fontSize: 12,
        marginTop: 4,
    },
    selectInput: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: "#DDD",
        borderRadius: 6,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#f6fbf9",
    },
    selectText: {
        fontSize: 15,
        color: "#111",
        flex: 1,
    },
    placeholderText: {
        fontSize: 15,
        color: "#999",
        flex: 1,
    },
    rowContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
    },
    halfInputContainer: {
        flex: 1,
    },
    genderContainer: {
        marginLeft: 10,
        marginTop: 0,
    },
    dietaryContainer: {
        marginTop: 10,
    },
    chipRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 10,
    },
    chip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#E5E7EB",
        backgroundColor: "#FFF",
    },
    chipActive: {
        backgroundColor: "#D1FAE5",
        borderColor: "#16A34A",
    },
    chipText: {
        fontSize: 13,
        color: "#6B7280",
    },
    chipTextActive: {
        color: "#16A34A",
        fontWeight: "600",
    },
    selectedGoalsContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 10,
        gap: 8,
    },
    selectedGoalChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#E8F5E9",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
    },
    selectedGoalText: {
        fontSize: 12,
        color: "#16A34A",
        fontWeight: "500",
    },
    saveButton: {
        backgroundColor: "#16A34A",
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 30,
        marginBottom: 20,
        shadowColor: "#16A34A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 5,
    },
    disabledButton: {
        backgroundColor: "#A0A0A0",
        opacity: 0.7,
    },
    saveButtonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        justifyContent: "flex-end",
    },
    modalContent: {
        backgroundColor: "#FFF",
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 30,
        maxHeight: height * 0.6,
    },
    healthGoalModal: {
        maxHeight: height * 0.7,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "700",
        color: "#111",
        marginBottom: 4,
        textAlign: "center",
    },
    modalSubtitle: {
        fontSize: 14,
        color: "#666",
        marginBottom: 20,
        textAlign: "center",
    },
    modalScrollView: {
        maxHeight: height * 0.5,
    },
    modalOption: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#EEE",
    },
    modalOptionText: {
        fontSize: 16,
        color: "#333",
        flex: 1,
    },
    selectedOptionText: {
        color: "#16A34A",
        fontWeight: "600",
    },
    doneButton: {
        backgroundColor: "#16A34A",
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: "center",
        marginTop: 16,
    },
    doneButtonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "600",
    },
});