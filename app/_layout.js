// app/_layout.js
import { router, Stack, usePathname } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, BackHandler, View } from "react-native";
import { isAuthenticated } from "../apis/storageService";
import { ToastProvider } from "../components/contexts/ToastContext";

const HOME_SCREENS = [
  '/home', '/packages', '/reports', '/profile', '/editprofile',
  '/testreport', '/appointmentbooking', '/checkoutscreen',
  '/packagedetails', '/packagecheckout', '/appointmentdetails',
  '/myappoinments', '/paymenthistory', '/termsconditions',
  '/helpsupport', '/privacypolicy', '/personalinfo', '/coursemodule',
  '/coursedetailsscreen', '/coursemoduledetails', '/learningresourcesscreen',
  '/quizscreen', '/hydrationtrackerscreen', '/hydrationsettingsscreen', '/hydrationhistoryscreen'
];

export default function RootLayout() {
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true); // ← Added loading state

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const authenticated = await isAuthenticated();
    if (authenticated) {
      if (pathname === '/' || pathname === '/login' || pathname === '/otp') {
        router.replace('/home');
      }
    }
    setIsLoading(false);
  };

  // Handle back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (HOME_SCREENS.includes(pathname)) {
          return true;
        }
        return false;
      }
    );
    return () => backHandler.remove();
  }, [pathname]);

  // ← Added loading screen
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  return (
    <ToastProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="otp" />
        <Stack.Screen name="home" />
        <Stack.Screen name="packages" />
        <Stack.Screen name="reports" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="editprofile" />
        <Stack.Screen name="testreport" />
        <Stack.Screen name="appointmentbooking" />
        <Stack.Screen name="checkoutscreen" />
        <Stack.Screen name="packagedetails" />
        <Stack.Screen name="packagecheckout" />
        <Stack.Screen name="appointmentdetails" />
        <Stack.Screen name="myappoinments" />
        <Stack.Screen name="paymenthistory" />
        <Stack.Screen name="termsconditions" />
        <Stack.Screen name="helpsupport" />
        <Stack.Screen name="privacypolicy" />
        {/* <Stack.Screen name="coursedetailsscreen" />
        <Stack.Screen name="courseplayerscreen" />
        <Stack.Screen name="coursecheckoutccreen" /> */}
        <Stack.Screen name="personalinfo" />
        <Stack.Screen name="medicaldetail" />
        <Stack.Screen name="lifestyle" />
        <Stack.Screen name="dietarypreference" />
        <Stack.Screen name="healthgoal" />
        <Stack.Screen name="purchase" />
        <Stack.Screen name="coursemodule" />
        <Stack.Screen name="coursemoduledetails" />
        <Stack.Screen name="learningresourcesscreen" />
        <Stack.Screen name="resourcedetailscreen" />
        <Stack.Screen name="myacademy" />
        <Stack.Screen name="academydetailscreen" />

        <Stack.Screen name="quizscreen" />
        <Stack.Screen name="hydrationtrackerscreen" />
        <Stack.Screen name="hydrationsettingsscreen" />
        <Stack.Screen name="hydrationhistoryscreen" />
        <Stack.Screen name="courseplayerscreen" />
        <Stack.Screen name="certificatescreen" />


      </Stack>
    </ToastProvider>
  );
}