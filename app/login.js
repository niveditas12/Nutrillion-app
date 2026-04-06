import { useRouter } from "expo-router";
import { useRef, useState } from "react";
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
import { sendOtp } from "../apis/api";
import { useToast } from "../components/contexts/ToastContext";

const { width, height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const LoginScreen = () => {
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();
  const scrollViewRef = useRef(null);
  const inputWrapperRef = useRef(null);
  const inputRef = useRef(null);

  const handleTermsPress = () => {
    router.push("/termsconditions");
  };

  const handleSupportPress = () => {
    router.push("/privacypolicy");
  };

  const validatePhoneNumber = (phoneNumber) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phoneNumber);
  };

  const handleSendOtp = async () => {
    if (!phone.trim()) {
      showToast("Please enter your mobile number", "error");
      return;
    }

    if (!validatePhoneNumber(phone)) {
      showToast("Please enter a valid 10-digit Indian mobile number", "error");
      return;
    }

    try {
      setLoading(true);
      const response = await sendOtp(phone);
      if (response && response.status === true) {
        showToast(`OTP sent to ${phone}`, "success");
        router.push({
          pathname: "/otp",
          params: { phoneNumber: phone }
        });

      } else {
        const errorMsg = response?.message || "Failed to send OTP";
        console.error("API Error:", errorMsg);
        showToast(errorMsg, "error");
      }
    } catch (error) {
      console.error("OTP Error Details:", error);

      let errorMessage = "Failed to send OTP. Please try again.";
      if (error.response?.data) {
        const serverError = error.response.data;
        errorMessage = serverError.message || serverError.error || errorMessage;
      } else if (error.request) {
        errorMessage = "No response from server. Please check your internet connection.";
      }

      showToast(errorMessage, "error");
    } finally {
      setLoading(false);
    }
  };

  const handleInputFocus = () => {
    setTimeout(() => {
      if (inputWrapperRef.current && scrollViewRef.current) {
        inputWrapperRef.current.measureLayout(
          scrollViewRef.current,
          (x, y) => {
            scrollViewRef.current.scrollTo({
              y: y - 40,
              animated: true,
            });
          },
          () => { }
        );
      }
    }, 300);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/images/newlogo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>

        <View style={styles.imageWrapper}>
          <Image
            source={require("../assets/images/login.png")}
            style={styles.image}
            resizeMode="cover"
          />
        </View>

        <View style={styles.content}>


          <Text style={styles.title}>
            Welcome to your Personalized Health Journey

          </Text>

          <Text style={styles.subtitle}>
            Connect with our best dietitian and Nutrigenomics expert team and get personalized diet plans tailored just for you.

          </Text>

          <Text style={styles.label}>Mobile Number</Text>

          <View
            style={styles.inputWrapper}
            ref={inputWrapperRef}
          >
            <View style={styles.countryCode}>
              <Text style={styles.flag}>🇮🇳</Text>
              <Text style={styles.code}>+91</Text>
            </View>

            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder="Enter your phone number"
              placeholderTextColor="#999"
              keyboardType="number-pad"
              maxLength={10}
              value={phone}
              onChangeText={(text) => {
                const numericText = text.replace(/[^0-9]/g, "");
                setPhone(numericText);
              }}
              editable={!loading}
              onFocus={handleInputFocus}
            />

          </View>
          <Text style={styles.subtitles}>
            Note: Make sure you enter a mobile number that is currently active and accessible to receive the OTP.

          </Text>
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSendOtp}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" size="small" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footerContainer}>
            <Text style={styles.footerText}>
              By continuing, you agree to our{" "}
              <Text style={styles.link} onPress={handleTermsPress}>
                Terms of Service
              </Text>
              {" "}and{" "}
              <Text style={styles.link} onPress={handleSupportPress}>
                Privacy Policy
              </Text>
            </Text>
          </View>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scroll: {
    flexGrow: 1,
  },
  logoContainer: {
    width: "100%",
    paddingTop: Platform.OS === 'ios' ? 60 :35,
    alignItems: "flex-start",
  },
  logo: {
    width: 140,
    height: 45,
  },
  imageWrapper: {
    width: "100%",
    height: width * 0.7,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop:10

  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 12

  },
  content: {
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  tag: {
    backgroundColor: "#E9F8EF",
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,

  },
  tagText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#16a34a",
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
    lineHeight: 34,
    marginBottom: 8,
    marginTop: 8
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
    marginBottom: 25,
  },
  subtitles: {
    fontSize: 12,
    color: "#666",
    lineHeight: 15,
    marginBottom: 15,
    marginTop: 5

  },
  label: {
    fontSize: 13,
    color: "#444",
    marginBottom: 6,
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: "#FAFAFA",
  },
  countryCode: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: "#E0E0E0",
  },
  flag: {
    fontSize: 18,
    marginRight: 5,
  },
  code: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingVertical: Platform.OS === 'ios' ? 10 : 8,
  },
  button: {
    backgroundColor: "#16a34a",
    height: 52,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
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
  footerContainer: {
    marginBottom: 30,
    alignItems: "flex-start",
  },
  footerText: {
    fontSize: 13,
    color: "#888",
    textAlign: "left",
    lineHeight: 18,
  },
  linksRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 2,
  },
  link: {
    color: "#16a34a",
    fontWeight: "600",
    fontSize: 14,
  },
});