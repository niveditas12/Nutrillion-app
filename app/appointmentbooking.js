import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import RazorpayCheckout from 'react-native-razorpay';
import { createAppointment, createOrder, staticGet, verifyPayment } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import { getAuthData, getToken } from "../apis/storageService";
import { useToast } from "../components/contexts/ToastContext";

const STATUSBAR_HEIGHT = getStatusBarHeight();
const SCROLL_TOP_PADDING = getScrollTopPadding();
const HEADER_HEIGHT = getHeaderHeight();

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 10)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 60; // iPhone: sirf 10px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};

const BookAppointmentScreen = () => {
    const router = useRouter();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState("video");
    const [gender, setGender] = useState("male");
    const [showPicker, setShowPicker] = useState(false);
    const [pickerMode, setPickerMode] = useState("date");
    const [consultationFees, setConsultationFees] = useState({
        audiocall: 1499,
        videocall: 1499
    });

    const [date, setDate] = useState(new Date());
    const [time, setTime] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState("Date of Appointment");
    const [selectedTime, setSelectedTime] = useState("Select Time");

    const [appointmentToken, setAppointmentToken] = useState(null);
    const [appointmentId, setAppointmentId] = useState(null);

    const [appointmentData, setAppointmentData] = useState({
        name: "",
        age: "",
        email: "",
        phone: "",
        comments: "",
        purpose: "",
    });

    useEffect(() => {
        fetchConsultationFees();
        fetchToken();
        fetchUserData();
    }, []);

    const fetchConsultationFees = async () => {
        try {
            const response = await staticGet();
            if (response?.status && response?.data) {
                setConsultationFees({
                    audiocall: parseInt(response.data.audiocall) || 1499,
                    videocall: parseInt(response.data.videocall) || 1499
                });
            }
        } catch (error) {
            console.error("Failed to fetch consultation fees:", error);
        }
    };

    const fetchToken = async () => {
        const token = await getToken();
        if (token) {
        }
    };

    const onDateChange = (event, selectedDate) => {
        setShowPicker(Platform.OS === 'ios');
        if (selectedDate) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                showToast("Please select a future date", "error");
                return;
            }

            setDate(selectedDate);
            const formattedDate = selectedDate.toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            });
            setSelectedDate(formattedDate);
        }
    };

    const onTimeChange = (event, selectedTime) => {
        setShowPicker(Platform.OS === 'ios');
        if (selectedTime) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (date.toDateString() === today.toDateString()) {
                const now = new Date();
                const selectedDateTime = new Date(date);
                selectedDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);

                const bufferTime = new Date(now.getTime() + 30 * 60000);

                if (selectedDateTime < bufferTime) {
                    showToast("Please select a time at least 30 minutes from now", "error");
                    return;
                }
            }

            setTime(selectedTime);
            const formattedTime = selectedTime.toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            });
            setSelectedTime(formattedTime);
        }
    };

    const showDatePicker = () => {
        setPickerMode("date");
        setShowPicker(true);
    };

    const showTimePicker = () => {
        setPickerMode("time");
        setShowPicker(true);
    };

    const handleRazorpayPayment = async (
        orderId,
        amount,
        appointmentId,
        apiData,
        appointmentToken
    ) => {
        setLoading(true);

        const options = {
            key: "rzp_live_mXbMcDGpxyATqU",
            amount,
            currency: "INR",
            name: "Nutrillion",
            description: "Consultation Appointment",
            order_id: orderId,
            prefill: {
                name: apiData.name,
                email: apiData.email,
                contact: apiData.phone,
            },
            theme: { color: "#0f9d58" },
            handler: async (response) => {
                try {
                    const verificationData = {
                        order_id: response.razorpay_order_id,
                        payment_id: response.razorpay_payment_id,
                        signature: response.razorpay_signature,
                        appointment_id: appointmentId,
                        token: appointmentToken,
                    };

                    const verifyResponse = await verifyPayment(verificationData);

                    if (verifyResponse?.status) {
                        showToast("Payment successful!", "success");
                        router.push({
                            pathname: "/home",
                            params: {
                                appointmentId,
                                paymentId: response.razorpay_payment_id,
                            },
                        });
                    } else {
                        showToast("Payment verification failed", "error");
                    }
                } catch (err) {
                    console.error(err);
                    showToast("Payment verification error", "error");
                } finally {
                    setLoading(false);
                }
            },
            modal: {
                ondismiss: () => {
                    setLoading(false);
                    showToast("Payment cancelled", "info");
                },
            },
        };

        if (Platform.OS === "web") {
            const loaded = await loadRazorpayScript();
            if (!loaded) {
                showToast("Razorpay SDK failed to load", "error");
                setLoading(false);
                return;
            }

            const rzp = new window.Razorpay(options);
            rzp.open();
        } else {
            RazorpayCheckout.open(options)
                .then(options.handler)
                .catch(() => {
                    setLoading(false);
                    showToast("Payment cancelled", "info");
                });
        }
    };

const fetchUserData = async () => {
    try {
        const authData = await getAuthData();
        if (authData && authData.user) {
            const user = authData.user;
            
            // Name, Age, Email, Phone prefill
            let phoneNumber = user.phone || '';
            phoneNumber = phoneNumber.replace(/[^0-9]/g, '');
            if (phoneNumber.length === 10) {
                phoneNumber = `+91 ${phoneNumber}`;
            } else {
                phoneNumber = user.phone || '';
            }
            
            setAppointmentData(prev => ({
                ...prev,
                name: user.name || prev.name,
                age: user.age ? String(user.age) : prev.age,
                email: user.email || prev.email,
                phone: phoneNumber,
            }));
            
            // Gender set
            if (user.gender) {
                const genderMap = {
                    'male': 'male',
                    'female': 'female',
                    'other': 'other',
                    'Male': 'male',
                    'Female': 'female',
                    'Other': 'other',
                    'M': 'male',
                    'F': 'female',
                    'm': 'male',
                    'f': 'female'
                };
                const mappedGender = genderMap[user.gender];
                if (mappedGender) {
                    setGender(mappedGender);
                }
            }
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
    }
};

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (typeof document === "undefined") {
                resolve(false);
                return;
            }

            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    const handleConfirmAppointment = async () => {
        if (!appointmentData.name.trim()) {
            showToast("Please enter your name", "error");
            return;
        }
        if (!appointmentData.age || parseInt(appointmentData.age) < 18 || parseInt(appointmentData.age) > 99) {
            showToast("Please enter a valid age between 18 and 99", "error");
            return;
        }
        if (!appointmentData.purpose.trim()) {
            showToast("Please enter purpose of consultation", "error");
            return;
        }
        if (!appointmentData.phone.trim() || appointmentData.phone === "+91 ") {
            showToast("Please enter your phone number", "error");
            return;
        }
        if (selectedDate === "Date of Appointment") {
            showToast("Please select appointment date", "error");
            return;
        }
        if (selectedTime === "Select Time") {
            showToast("Please select appointment time", "error");
            return;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (date < today) {
            showToast("Cannot select past dates", "error");
            return;
        }

        const apiData = {
            name: appointmentData.name.trim(),
            email: appointmentData.email.trim() || "",
            phone: appointmentData.phone.replace("+91 ", "").trim(),
            mode_consultation: mode === "video" ? "Video Call" : "Voice Call",
            purpose: appointmentData.purpose.trim(),
            age: appointmentData.age,
            gender: gender.charAt(0).toUpperCase() + gender.slice(1),
            appointment_date: formatDateForAPI(date),
            appointment_time: formatTimeForAPI(time),
            comments: appointmentData.comments.trim() || "",
            type: "Home Page"
        };

        try {
            setLoading(true);

            const appointmentResponse = await createAppointment(apiData);
            if (appointmentResponse && appointmentResponse.status === true) {
                const appointmentId = appointmentResponse.data?.appointment_id;
                const appointmentToken = appointmentResponse.data?.appointmentToken;
                setAppointmentId(appointmentId);
                setAppointmentToken(appointmentToken);

                await AsyncStorage.setItem('appointmentToken', appointmentToken);
                await AsyncStorage.setItem('appointmentId', appointmentId.toString());

                const amount = mode === "video" ? consultationFees.videocall : consultationFees.audiocall;
                const orderData = {
                    appointment_id: appointmentId,
                    token: appointmentToken,
                    amount: amount,
                    currency: 'INR'
                };

                const orderResponse = await createOrder(orderData);
                if (orderResponse && orderResponse.status === 'created') {

                    await handleRazorpayPayment(
                        orderResponse?.id,
                        orderResponse?.amount,
                        appointmentId,
                        apiData,
                        appointmentToken
                    );
                } else {
                    setLoading(false);
                    const errorMsg = orderResponse?.message || "Failed to create order";
                    console.error("Step 3 Failed:", errorMsg, orderResponse);
                    showToast(errorMsg, "error");
                }
            } else {
                setLoading(false);
                const errorMsg = appointmentResponse?.message || "Failed to create appointment";
                console.error("Step 1 Failed:", errorMsg, appointmentResponse);
                showToast(errorMsg, "error");
            }
        } catch (error) {
            setLoading(false);
            console.error("Booking Error - Full details:", {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                stack: error.stack
            });

            let errorMessage = "Failed to process booking. Please try again.";

            if (error.response?.data) {
                const serverError = error.response.data;
                errorMessage = serverError.message || serverError.error || errorMessage;
            } else if (error.message) {
                errorMessage = error.message;
            }

            showToast(errorMessage, "error");
        }
    };

    const formatDateForAPI = (dateObj) => {
        const year = dateObj.getFullYear();
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    const formatTimeForAPI = (timeObj) => {
        const hours = String(timeObj.getHours()).padStart(2, '0');
        const minutes = String(timeObj.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header with Title and Subtitle */}
                <View style={styles.fixedHeader}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>

                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Book Appointment</Text>
                        <Text style={styles.headerSubTitle}>Online Consultation • 100% Secure</Text>
                    </View>

                    <View style={styles.headerRight} />
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    

                    <Text style={styles.subtitle}>
                        Schedule an online appointment with trusted professionals. Let us help
                        you with personalized support tailored to your needs.
                    </Text>

                    <View style={styles.noticeBox}>
                        <Ionicons name="information-circle-outline" size={18} color="#0f9d58" />
                        <Text style={styles.noticeText}>
                            Your appointment will be confirmed once the payment is completed.
                        </Text>
                    </View>

                    <Text style={styles.sectionTitle}>Basic Details</Text>
                    <View style={styles.card}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Name*</Text>
                            <TextInput
                                style={styles.input}
                                value={appointmentData.name}
                                onChangeText={(text) => setAppointmentData({ ...appointmentData, name: text })}
                                placeholder="Enter your full name"
                                editable={!loading}
                                placeholderTextColor="#999"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Mode of Consultation</Text>
                            <View style={styles.modeRow}>
                                <TouchableOpacity
                                    style={[
                                        styles.modeButton,
                                        mode === "video" && styles.modeActive,
                                    ]}
                                    onPress={() => setMode("video")}
                                    disabled={loading}
                                >
                                    <Ionicons
                                        name="videocam"
                                        size={16}
                                        color={mode === "video" ? "#fff" : "#0f9d58"}
                                    />
                                    <Text
                                        style={[
                                            styles.modeText,
                                            mode === "video" && styles.modeTextActive,
                                        ]}
                                    >
                                        Video Call
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[
                                        styles.modeButton,
                                        mode === "voice" && styles.modeActive,
                                    ]}
                                    onPress={() => setMode("voice")}
                                    disabled={loading}
                                >
                                    <Ionicons
                                        name="call"
                                        size={16}
                                        color={mode === "voice" ? "#fff" : "#0f9d58"}
                                    />
                                    <Text
                                        style={[
                                            styles.modeText,
                                            mode === "voice" && styles.modeTextActive,
                                        ]}
                                    >
                                        Voice Call
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Purpose*</Text>
                            <TextInput
                                style={styles.input}
                                value={appointmentData.purpose}
                                onChangeText={(text) => setAppointmentData({ ...appointmentData, purpose: text })}
                                placeholder="e.g., Weight loss, Diabetes management"
                                editable={!loading}
                                placeholderTextColor="#999"
                            />
                            <Text style={styles.purposeHint}>
                                Choose a purpose to help us match the right nutritionist.
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Health Details</Text>
                    <View style={styles.card}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Age*</Text>
                            <TextInput
                                style={styles.input}
                                value={appointmentData.age}
                                onChangeText={(text) => {
                                    const numericText = text.replace(/[^0-9]/g, '');
                                    setAppointmentData({ ...appointmentData, age: numericText });
                                }}
                                placeholder="18 - 99 years"
                                keyboardType="number-pad"
                                maxLength={2}
                                editable={!loading}
                                placeholderTextColor="#999"
                            />
                            {appointmentData.age && (parseInt(appointmentData.age) < 18 || parseInt(appointmentData.age) > 99) && (
                                <Text style={styles.errorText}>
                                    Please enter a valid age between 18 and 99
                                </Text>
                            )}
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Gender*</Text>
                            <View style={styles.genderRow}>
                                {["male", "female", "other"].map((item) => (
                                    <TouchableOpacity
                                        key={item}
                                        style={[
                                            styles.genderButton,
                                            gender === item && styles.genderActive,
                                        ]}
                                        onPress={() => setGender(item)}
                                        disabled={loading}
                                    >
                                        <Text
                                            style={[
                                                styles.genderText,
                                                gender === item && styles.genderTextActive,
                                            ]}
                                        >
                                            {item.charAt(0).toUpperCase() + item.slice(1)}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Appointment Slot</Text>
                    <View style={styles.card}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Date of Appointment*</Text>
                            <Text style={styles.dateHint}>
                                Tap to select date from available slots.
                            </Text>
                            <TouchableOpacity
                                style={styles.selectInput}
                                onPress={showDatePicker}
                                disabled={loading}
                            >
                                <Text style={selectedDate === "Date of Appointment" ? styles.placeholderText : styles.selectText}>
                                    {selectedDate}
                                </Text>
                                <Ionicons name="calendar-outline" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Select Time*</Text>
                            <TouchableOpacity
                                style={styles.selectInput}
                                onPress={showTimePicker}
                                disabled={loading}
                            >
                                <Text style={selectedTime === "Select Time" ? styles.placeholderText : styles.selectText}>
                                    {selectedTime}
                                </Text>
                                <Ionicons name="time-outline" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <Text style={styles.sectionTitle}>Contact Details</Text>
                    <View style={styles.card}>
                      <View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>Email Address</Text>
    <TextInput
        style={[styles.input, styles.disabledInput]}
        value={appointmentData.email}
        onChangeText={(text) => setAppointmentData({ ...appointmentData, email: text })}
        placeholder="Enter your email"
        keyboardType="email-address"
        autoCapitalize="none"
        editable={false}  // <-- false kar diya
        placeholderTextColor="#999"
    />
</View>
<View style={styles.inputContainer}>
    <Text style={styles.inputLabel}>Phone Number*</Text>
    <View style={styles.phoneRow}>
        <View style={styles.countryCodeWrapper}>
            <Text style={styles.countryCode}>+91</Text>
        </View>
        <TextInput
            style={[styles.phoneInput, styles.disabledInput]}
            value={appointmentData.phone.replace('+91 ', '')}
            onChangeText={(text) => {
                const numericText = text.replace(/[^0-9]/g, '');
                setAppointmentData({ ...appointmentData, phone: `+91 ${numericText}` });
            }}
            placeholder="Enter your phone number" 
            keyboardType="number-pad"
            maxLength={10}
            editable={false}  // <-- false kar diya
            placeholderTextColor="#999"
        />
    </View>
</View>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Comments (Optional)</Text>
                            <TextInput
                                style={[styles.input, styles.textArea]}
                                placeholder="Add any notes or concerns"
                                multiline
                                numberOfLines={4}
                                value={appointmentData.comments}
                                onChangeText={(text) => setAppointmentData({ ...appointmentData, comments: text })}
                                editable={!loading}
                                placeholderTextColor="#999"
                            />
                        </View>
                    </View>

                    <View style={styles.amountCard}>
                        <Text style={styles.amountLabel}>Total Amount</Text>
                        <Text style={styles.amountValue}>
                            ₹{mode === "video" ? consultationFees.videocall : consultationFees.audiocall}
                        </Text>
                    </View>

                    <TouchableOpacity
                        style={[styles.confirmButton, loading && styles.confirmButtonDisabled]}
                        onPress={handleConfirmAppointment}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" size="small" />
                        ) : (
                            <Text style={styles.confirmText}>Confirm & Pay</Text>
                        )}
                    </TouchableOpacity>

                    <Text style={styles.footerText}>
                        Please review your details carefully before confirming the appointment. Once confirmed, rescheduling or cancellation will not be available.
                    </Text>

                    <View style={styles.bottomSpacer} />
                </ScrollView>
            </View>

            {showPicker && (
                <DateTimePicker
                    value={pickerMode === "date" ? date : time}
                    mode={pickerMode}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={pickerMode === "date" ? onDateChange : onTimeChange}
                    minimumDate={pickerMode === "date" ? new Date() : undefined}
                    minuteInterval={30}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8F8F8",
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
        paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F7F7F7",
        borderBottomColor: '#F0F0F0',
    },
    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
        flexShrink: 0,
    },
    headerCenter: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
    },
    headerRight: {
        width: 34,
        flexShrink: 0,
    },
    headerTitle: {
        fontSize: Platform.OS === 'android' ? 18 : 22,
        fontWeight: "700",
        color: "#111",
        textAlign: "center",
    },
    headerSubTitle: {
        fontSize: Platform.OS === 'android' ? 9 : 11,
        color: "#58B86C",
        fontWeight: "600",
        marginTop: 1,
        textAlign: "center",
    },
    scrollContent: {
     paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
            paddingHorizontal: HORIZONTAL_PADDING,

    },
    progressWrap: {
        backgroundColor: "#F1F1F1",
        borderRadius: 18,
        padding: 16,
        marginBottom: 22,
        marginTop: 10,
    },
    progressBg: {
        height: 4,
        backgroundColor: "#DDD",
        borderRadius: 10,
        overflow: "hidden",
    },
    progressFill: {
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
    subtitle: {
        fontSize: 14,
        color: "#666",
        lineHeight: 20,
        marginBottom: 16,
    },
    noticeBox: {
        flexDirection: "row",
        backgroundColor: "#E8F5E9",
        padding: 14,
        borderRadius: 10,
        gap: 10,
        marginBottom: 25,
        alignItems: "flex-start",
    },
    noticeText: {
        fontSize: 13,
        color: "#2E7D32",
        flex: 1,
        lineHeight: 18,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111",
        marginBottom: 12,
    },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#ECECEC",
    },
    amountCard: {
        backgroundColor: "#E8F5E9",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#58B86C",
    },
    amountLabel: {
        fontSize: 16,
        color: "#374151",
        fontWeight: "600",
    },
    amountValue: {
        fontSize: 24,
        color: "#58B86C",
        fontWeight: "700",
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        color: "#9A9A9A",
        marginBottom: 7,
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
    selectInput: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        height: 48,
        backgroundColor: "#fff",
        borderRadius: 10,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: "#ECECEC",
    },
    selectText: {
        fontSize: 15,
        color: "#111",
        fontWeight: "500",
    },
    placeholderText: {
        fontSize: 15,
        color: "#999",
    },
    modeRow: {
        flexDirection: "row",
        gap: 12,
    },
    modeButton: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#58B86C",
        flex: 1,
        justifyContent: "center",
        backgroundColor: "#fff",
    },
    disabledInput: {
    backgroundColor: '#F5F5F5',
    color: '#666',
    opacity: 0.8,
},
    modeActive: {
        backgroundColor: "#58B86C",
    },
    modeText: {
        fontSize: 14,
        color: "#58B86C",
        fontWeight: "600",
    },
    modeTextActive: {
        color: "#fff",
    },
    purposeHint: {
        fontSize: 12,
        color: "#999",
        marginTop: 6,
        fontStyle: 'italic',
    },
    dateHint: {
        fontSize: 12,
        color: "#999",
        marginBottom: 8,
        fontStyle: 'italic',
    },
  genderRow: {
    flexDirection: "row",
    justifyContent: "space-between", // This creates equal space between buttons
    gap: 8, // Small gap between buttons
},
genderButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    flex: 1, // Each button takes equal space
    alignItems: "center",
    backgroundColor: "#fff",
    height: 35,
    justifyContent: "center",
    marginHorizontal: 4, // Small margin on each side
},
genderActive: {
    backgroundColor: "#58B86C",
    borderColor: "#58B86C",
},
genderText: {
    fontSize: 14,
    color: "#374151",
    fontWeight: "600",
},
genderTextActive: {
    color: "#fff",
},
    phoneRow: {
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
    textArea: {
        height: 100,
        textAlignVertical: "top",
        paddingTop: 12,
    },
    errorText: {
        fontSize: 12,
        color: "#DC2626",
        marginTop: 6,
        fontWeight: "500",
    },
    confirmButton: {
        backgroundColor: "#58B86C",
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 16,
        shadowColor: "#58B86C",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    confirmButtonDisabled: {
        backgroundColor: "#9dc8aa",
        opacity: 0.7,
    },
    confirmText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
    footerText: {
        fontSize: 13,
        color: "#999",
        textAlign: "center",
        marginTop: 8,
        lineHeight: 18,
        marginBottom: 8,
        paddingHorizontal: 4,
    },
    bottomSpacer: {
        height: Platform.OS === 'android' ? 50 : 30,
    },
});

export default BookAppointmentScreen;