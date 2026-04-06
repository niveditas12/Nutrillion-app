import { useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { getToken, getUserData } from "../apis/storageService";

export default function Index() {
  const router = useRouter();

  const ripple1 = useRef(new Animated.Value(0)).current;
  const ripple2 = useRef(new Animated.Value(0)).current;
  const ripple3 = useRef(new Animated.Value(0)).current;

  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textTranslateY = useRef(new Animated.Value(30)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rippleAnimation = (anim, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 2500,
            easing: Easing.bezier(0.4, 0, 0.2, 1),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.parallel([
      Animated.timing(textTranslateY, {
        toValue: 0,
        duration: 600,
        delay: 300,
        easing: Easing.out(Easing.back(1.2)),
        useNativeDriver: true,
      }),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 500,
        delay: 300,
        useNativeDriver: true,
      }),
    ]).start();

    rippleAnimation(ripple1, 0);
    rippleAnimation(ripple2, 800);
    rippleAnimation(ripple3, 1600);
  }, []);

 useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await getToken();
        const userData = await getUserData(); 
        
        if (token && userData) {
          
          router.replace("/home");
        } else {
          if (token && !userData) {
            await clearAuthData();
          }
          router.replace("/login");
        }
      } catch (error) {
        console.error("Auth check error:", error);
        router.replace("/login");
      }
    };

    const timer = setTimeout(() => {
      checkAuth();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);
  const renderRipple = (anim, size) => ({
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [0.4, 1.6],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.3, 0.7, 1],
      outputRange: [0.4, 0.3, 0.15, 0],
    }),
    width: size,
    height: size,
    borderRadius: size / 2,
  });

  return (
    <View style={styles.container}>
      <View style={styles.backgroundGradient}>
        <View style={styles.gradientTop} />
        <View style={styles.gradientBottom} />
      </View>

      <Animated.View style={[styles.ripple, renderRipple(ripple1, 320)]} />
      <Animated.View style={[styles.ripple, renderRipple(ripple2, 280)]} />
      <Animated.View style={[styles.ripple, renderRipple(ripple3, 240)]} />

      <Animated.View style={[styles.rippleSmall, renderRipple(ripple1, 400)]} />
      <Animated.View style={[styles.rippleSmall, renderRipple(ripple2, 360)]} />

      <View style={styles.logoTextContainer}>
        <Animated.View
          style={[
            styles.centerCircle,
            {
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
            }
          ]}
        >
          <View style={styles.innerGlow} />
          <Image
            source={require("../assets/images/Android.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.textWrapper,
            {
              transform: [{ translateY: textTranslateY }],
              opacity: textOpacity,
            }
          ]}
        >
          <Text style={styles.title}>Nutrillion</Text>
          <View style={styles.subtitleContainer}>
            <Text style={styles.subtitle}>Your health genie</Text>
          </View>

        </Animated.View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f9f4",
    justifyContent: "center",
    alignItems: "center",
  },
  backgroundGradient: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  gradientTop: {
    position: "absolute",
    top: -100,
    right: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(22, 163, 74, 0.05)",
  },
  gradientBottom: {
    position: "absolute",
    bottom: -80,
    left: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(22, 163, 74, 0.05)",
  },
  ripple: {
    position: "absolute",
    backgroundColor: "rgba(22, 163, 74, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(22, 163, 74, 0.1)",
  },
  rippleSmall: {
    position: "absolute",
    backgroundColor: "rgba(22, 163, 74, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(22, 163, 74, 0.05)",
  },
  logoTextContainer: {
    alignItems: "center",
    zIndex: 10,
  },
  centerCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#4cbd75",
    justifyContent: "center",
    alignItems: "center",
    elevation: 12,
    shadowColor: "#16a34a",
    shadowOffset: {
      width: 0,
      height: 6,
    },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  innerGlow: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    top: 10,
    left: 10,
  },
  logo: {
    width: 130,
    height: 130,
    zIndex: 2,
  },
  textWrapper: {
    marginTop: 15,
    alignItems: "center",
  },
  title: {
    color: "#16a34a",
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 8,
    letterSpacing: 1,
    textShadowColor: "rgba(22, 163, 74, 0.2)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#16a34a",
    marginHorizontal: 8,
    opacity: 0.5,
  },
  subtitle: {
    color: "#16a34a",
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 1,
    opacity: 0.9,
  },
  tagline: {
    color: "rgba(22, 163, 74, 0.6)",
    fontSize: 14,
    fontWeight: "500",
    letterSpacing: 2,
    marginTop: 5,
  },
  bottomIndicator: {
    position: "absolute",
    bottom: 50,
    flexDirection: "row",
    alignItems: "center",
  },
  indicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(22, 163, 74, 0.2)",
    marginHorizontal: 4,
  },
  indicatorDotActive: {
    width: 20,
    backgroundColor: "#16a34a",
    opacity: 0.8,
  },
});