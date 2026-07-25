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
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import RazorpayCheckout from 'react-native-razorpay';
import { createAppointment, createOrder, staticGet, verifyPayment } from "../apis/api";
import { getAuthData, getToken } from "../apis/storageService";
import { useToast } from "../components/contexts/ToastContext";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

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

    const isTimeValid = (selectedTime) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (date.toDateString() === today.toDateString()) {
            const now = new Date();
            const selectedDateTime = new Date(date);
            selectedDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);

            const bufferTime = new Date(now.getTime() + 30 * 60000);

            if (selectedDateTime < bufferTime) {
                showToast("Please select a time at least 30 minutes from now", "error");
                return false;
            }
        }
        return true;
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
            if (authData && authData.user && authData.user.phone) {
                const phoneNumber = authData.user.phone.replace(/[^0-9]/g, '');
                setAppointmentData(prev => ({
                    ...prev,
                    phone: `+91 ${phoneNumber}`
                }));
            }
        } catch (error) {
            console.error('Error fetching user phone number:', error);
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
       
                <View style={styles.fixedHeader}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#111" />
                    </TouchableOpacity>

                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Book Appointment</Text>
                        <Text style={styles.headerSubTitle}>
                            Online Consultation • 100% Secure
                        </Text>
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
                                style={styles.input}
                                value={appointmentData.email}
                                onChangeText={(text) => setAppointmentData({ ...appointmentData, email: text })}
                                placeholder="Enter your email"
                                keyboardType="email-address"
                                autoCapitalize="none"
                                editable={!loading}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Phone Number*</Text>
                            <View style={styles.phoneRow}>
                                <Text style={styles.countryCode}>+91</Text>
                                <TextInput
                                    style={styles.phoneInput}
                                    value={appointmentData.phone.replace('+91 ', '')}
                                    onChangeText={(text) => {
                                        const numericText = text.replace(/[^0-9]/g, '');
                                        setAppointmentData({ ...appointmentData, phone: `+91 ${numericText}` });
                                    }}
                                    placeholder="Enter your phone number" keyboardType="number-pad"
                                    maxLength={10}
                                    editable={false}
                                />
                                <View style={styles.verifiedBadge}>
                                    <Ionicons name="checkmark-circle" size={14} color="#0f9d58" />
                                    <Text style={styles.verifiedText}>Verified</Text>
                                </View>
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
                    {...(pickerMode === "time" && Platform.OS === 'ios' && date.toDateString() === new Date().toDateString() ? {
                        minimumDate: new Date(Date.now() + 30 * 60000)
                    } : {})}
                />
            )}
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#FFF",
    },
    container: {
        flex: 1,
        backgroundColor: "#FFF",
        position: 'relative',
    }, fixedHeader: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        backgroundColor: "#FFF",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: STATUSBAR_HEIGHT + 8,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    headerCenter: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    headerRight: {
        width: 34,
    },

   scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 70, 
},
    headerTextWrapper: {
        marginLeft: 10,
    },
    backButton: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#f6fbf9",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 26,
        fontWeight: "700",
        color: "#222",
        textAlign: "center",
    },

    headerSubTitle: {
        fontSize: 12,
        color: "#0f9d58",
        fontWeight: "600",
        marginTop: 2,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 14,
        color: "#6B7280",
        lineHeight: 20,
        marginBottom: 20,
        marginTop:20
    },
    noticeBox: {
        flexDirection: "row",
        backgroundColor: "#E7F6EF",
        padding: 14,
        borderRadius: 10,
        gap: 10,
        marginBottom: 25,
        alignItems: "flex-start",
    },
    noticeText: {
        fontSize: 13,
        color: "#0f9d58",
        flex: 1,
        lineHeight: 18,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0f1724",
        marginBottom: 12,
    },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    amountCard: {
        backgroundColor: "#E7F6EF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#0f9d58",
    },
    amountLabel: {
        fontSize: 16,
        color: "#374151",
        fontWeight: "600",
    },
    amountValue: {
        fontSize: 24,
        color: "#0f9d58",
        fontWeight: "700",
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 14,
        color: "#374151",
        marginBottom: 8,
        fontWeight: "600",
    },
    input: {
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 15,
        color: "#111827",
        backgroundColor: "#F9FAFB",
    },
    selectInput: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: "#D1D5DB",
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 14,
        backgroundColor: "#F9FAFB",
    },
    selectText: {
        fontSize: 15,
        color: "#111827",
        fontWeight: "500",
    },
    placeholderText: {
        fontSize: 15,
        color: "#9CA3AF",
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
        borderColor: "#0f9d58",
        flex: 1,
        justifyContent: "center",
    },
    modeActive: {
        backgroundColor: "#0f9d58",
    },
    modeText: {
        fontSize: 14,
        color: "#0f9d58",
        fontWeight: "600",
    },
    modeTextActive: {
        color: "#fff",
    },
    purposeHint: {
        fontSize: 12,
        color: "#6B7280",
        marginTop: 6,
        fontStyle: 'italic',
    },
    dateHint: {
        fontSize: 12,
        color: "#6B7280",
        marginBottom: 8,
        fontStyle: 'italic',
    },
    genderRow: {
        flexDirection: "row",
        gap: 12,
    },
    genderButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        flex: 1,
        alignItems: "center",
    },
    genderActive: {
        backgroundColor: "#0f9d58",
        borderColor: "#0f9d58",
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
        borderColor: "#D1D5DB",
        borderRadius: 8,
        backgroundColor: "#F9FAFB",
        paddingHorizontal: 16,
    },
    countryCode: {
        fontSize: 15,
        color: "#111827",
        marginRight: 8,
        fontWeight: "600",
    },
    phoneInput: {
        flex: 1,
        fontSize: 15,
        paddingVertical: 14,
        color: "#111827",
    },
    verifiedBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        backgroundColor: "#E7F6EF",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    verifiedText: {
        fontSize: 11,
        color: "#0f9d58",
        fontWeight: "600",
    },
    textArea: {
        height: 100,
        textAlignVertical: "top",
    },
    errorText: {
        fontSize: 12,
        color: "#DC2626",
        marginTop: 6,
        fontWeight: "500",
    },
    confirmButton: {
        backgroundColor: "#0f9d58",
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 8,
        marginBottom: 16,
        shadowColor: "#0f9d58",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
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
        fontSize: 14,
        color: "#6B7280",
        textAlign: "center",
        marginTop: 8,
        lineHeight: 18,
    },
});

export default BookAppointmentScreen;