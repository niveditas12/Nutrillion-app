import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { sendOtp, verifyOtp } from "../apis/api";
import { storeAuthData } from "../apis/storageService";
import { useToast } from "../components/contexts/ToastContext";

const { width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const OTP_LENGTH = 4;

const OtpScreen = () => {
    const [otp, setOtp] = useState(["", "", "", ""]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const inputs = useRef([]);
    const router = useRouter();
    const { showToast } = useToast();

    const params = useLocalSearchParams();
    const phoneNumber = params.phoneNumber;

    const handleChange = (text, index) => {
        // Allow only numeric input
        if (text && !/^\d$/.test(text)) return;
        
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        // Auto-focus next box when text is entered
        if (text && index < OTP_LENGTH - 1) {
            inputs.current[index + 1].focus();
        }

        // Auto-verify when all boxes are filled
        if (text && index === OTP_LENGTH - 1) {
            const fullOtp = newOtp.join("");
            if (fullOtp.length === OTP_LENGTH) {
                handleVerify(fullOtp);
            }
        }
    };

    const handleKeyPress = (e, index) => {
        // Handle backspace key
        if (e.nativeEvent.key === 'Backspace') {
            if (otp[index] === '' && index > 0) {
                // Move to previous box if current is empty
                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
                inputs.current[index - 1].focus();
            } else if (otp[index] !== '') {
                // Clear current box
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
            }
        }
    };

    const handlePaste = (text, index) => {
        // Handle paste of full OTP
        if (text && text.length === OTP_LENGTH) {
            const otpArray = text.split('').slice(0, OTP_LENGTH);
            const newOtp = [...otp];
            otpArray.forEach((char, i) => {
                if (i < OTP_LENGTH) {
                    newOtp[i] = char;
                }
            });
            setOtp(newOtp);
            // Auto-verify after paste
            const fullOtp = newOtp.join("");
            if (fullOtp.length === OTP_LENGTH) {
                handleVerify(fullOtp);
            }
            // Focus last box
            if (inputs.current[OTP_LENGTH - 1]) {
                inputs.current[OTP_LENGTH - 1].focus();
            }
        }
    };

    const handleVerify = async (enteredOtp = null) => {
        const fullOtp = enteredOtp || otp.join("");

        if (fullOtp.length !== OTP_LENGTH) {
            showToast("Please enter all 4 digits", "error");
            return;
        }

        if (!/^\d{4}$/.test(fullOtp)) {
            showToast("Please enter valid 4-digit OTP", "error");
            return;
        }
        if (!phoneNumber) {
            showToast("Phone number not found. Please login again.", "error");
            return;
        }

        try {
            setLoading(true);
            const response = await verifyOtp(phoneNumber, fullOtp);

            if (response && response.status === true) {
                await storeAuthData(response);
                showToast("OTP verified successfully!", "success");

                setTimeout(() => {
                    if (response.data?.profile_complete_status === 1) {
                        router.replace("/home");
                    } else {
                        router.replace("/editprofile");
                    }
                }, 2000);

            } else {
                const errorMsg = response?.message || "Invalid OTP";
                showToast(errorMsg, "error");
                // Clear OTP on error
                setOtp(["", "", "", ""]);
                if (inputs.current[0]) {
                    inputs.current[0].focus();
                }
            }
        } catch (error) {
            console.error("Verify OTP Error:", error);
            let errorMessage = "Failed to verify OTP. Please try again.";
            if (error.response?.data) {
                const serverError = error.response.data;
                errorMessage = serverError.message || serverError.error || errorMessage;
            }
            showToast(errorMessage, "error");
            // Clear OTP on error
            setOtp(["", "", "", ""]);
            if (inputs.current[0]) {
                inputs.current[0].focus();
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = async () => {
        if (!phoneNumber) {
            showToast("Phone number not found", "error");
            return;
        }

        try {
            setLoading(true);
            const response = await sendOtp(phoneNumber);
            if (response && response.status === true) {
                showToast(`OTP resent to ${phoneNumber}`, "success");
                setTimer(30);
                setOtp(["", "", "", ""]);
                if (inputs.current[0]) {
                    inputs.current[0].focus();
                }
            } else {
                const errorMsg = response?.message || "Failed to resend OTP";
                showToast(errorMsg, "error");
            }
        } catch (error) {
            console.error("Resend OTP Error:", error);
            showToast("Failed to resend OTP", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let interval;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topCircle}>
                    <Image
                        source={require('../assets/images/Android.png')}
                        style={styles.circleImage}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.content}>
                    <Text style={styles.title}>Verification Codessss</Text>

                    <Text style={styles.subtitle}>
                        We have sent the code verification to{"\n"}
                        <Text style={styles.phoneText}>
                            +91 {phoneNumber}
                        </Text>
                    </Text>

                    <View style={styles.otpRow}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={(ref) => (inputs.current[index] = ref)}
                                style={[
                                    styles.otpBox,
                                    digit ? styles.otpActive : null,
                                ]}
                                keyboardType="number-pad"
                                maxLength={1}
                                value={digit}
                                onChangeText={(text) => handleChange(text, index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                onPaste={(e) => {
                                    const pastedText = e.nativeEvent?.text || '';
                                    handlePaste(pastedText, index);
                                }}
                                editable={!loading}
                                selectTextOnFocus
                                autoFocus={index === 0}
                            />
                        ))}
                    </View>

                    <View style={styles.resendContainer}>
                        {timer > 0 ? (
                            <Text style={styles.resendText}>
                                Resend code in <Text style={styles.timer}>{formatTime(timer)}</Text>
                            </Text>
                        ) : (
                            <TouchableOpacity
                                onPress={handleResendOtp}
                                disabled={loading}
                                style={styles.resendButton}
                            >
                                <Text style={styles.resendLink}>
                                    {loading ? "Resending..." : "Resend OTP"}
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                <View style={styles.buttonWrapper}>
                    <TouchableOpacity
                        style={[styles.button, loading && styles.buttonDisabled]}
                        onPress={() => handleVerify()}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFF" size="small" />
                        ) : (
                            <Text style={styles.buttonText}>Verify</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default OtpScreen;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FFFFFF",
    },
    scroll: {
        flexGrow: 1,
        paddingVertical: 20,
    },
    topCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#E9F8EF",
        alignSelf: "center",
        marginTop: 100,
        marginBottom: 30,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
    },
    circleImage: {
        width: 80,
        height: 80,
        tintColor: "#16a34a",
    },
    content: {
        paddingHorizontal: HORIZONTAL_PADDING,
        alignItems: "center",
    },
    title: {
        fontSize: 26,
        fontWeight: "700",
        color: "#111",
        marginBottom: 10,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        color: "#777",
        textAlign: "center",
        lineHeight: 20,
        marginBottom: 30,
    },
    phoneText: {
        fontWeight: "600",
        color: "#111",
    },
    otpRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        width: "80%",
        marginBottom: 20,
    },
    otpBox: {
        width: 60,
        height: 60,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#E0E0E0",
        textAlign: "center",
        fontSize: 20,
        fontWeight: "600",
        backgroundColor: "#FAFAFA",
    },
    otpActive: {
        borderColor: "#16a34a",
        backgroundColor: "#FFFFFF",
    },
    resendContainer: {
        minHeight: 40,
        justifyContent: "center",
        alignItems: "center",
    },
    resendText: {
        fontSize: 14,
        color: "#999",
        textAlign: "center",
    },
    timer: {
        color: "#16a34a",
        fontWeight: "600",
    },
    resendButton: {
        padding: 10,
    },
    resendLink: {
        color: "#16a34a",
        fontWeight: "600",
        fontSize: 14,
        textDecorationLine: "underline",
    },
    buttonWrapper: {
        paddingHorizontal: HORIZONTAL_PADDING,
        marginTop: "auto",
        marginBottom: 30,
    },
    button: {
        backgroundColor: "#16a34a",
        height: 52,
        borderRadius: 12,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 40,
    },
    buttonDisabled: {
        backgroundColor: "#9dc8aa",
        opacity: 0.7,
    },
    buttonText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "700",
    },
});