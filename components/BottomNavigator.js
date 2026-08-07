import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function BottomNavigator() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const tabs = [
    {
      name: "Home",
      route: "/home",
      icon: (
        <Ionicons
          name="home-outline"
          size={24}
          color={pathname === "/home" ? "#20C997" : "#A7A7A7"}
        />
      ),
    },
    {
      name: "Academy",
      route: "/mycoursesscreen",
      icon: (
        <MaterialCommunityIcons
          name="book-open-page-variant-outline"
          size={24}
          color={pathname === "/mycoursesscreen" ? "#20C997" : "#A7A7A7"}
        />
      ),
    },
    {
      name: "Programs",
      route: "/purchase",
      center: true,
      icon: (
        <MaterialCommunityIcons
          name="heart-pulse"
          size={30}
          color="#fff"
        />
      ),
    },
    {
      name: "Consult",
      route: "/myappoinments",
      icon: (
        <Ionicons
          name="calendar-outline"
          size={24}
          color={pathname === "/myappoinments" ? "#20C997" : "#A7A7A7"}
        />
      ),
    },
    {
      name: "Profile",
      route: "/profile",
      icon: (
        <Ionicons
          name="person-outline"
          size={24}
          color={pathname === "/profile" ? "#20C997" : "#A7A7A7"}
        />
      ),
    },
  ];

  // ✅ Sirf iPhone ke liye bottom padding 0, Android mein same rakho
  const getBottomPadding = () => {
    if (Platform.OS === 'ios') {
      return 0; // iPhone: no extra padding
    } else {
      return insets.bottom || 0; // Android: same as before
    }
  };

  return (
    <View style={[styles.wrapper, { paddingBottom: getBottomPadding() }]}>
      <View style={styles.container}>
        {tabs.map((tab, index) => {
          if (tab.center) {
            return (
              <TouchableOpacity
                key={index}
                style={styles.centerWrapper}
                activeOpacity={0.9}
                onPress={() => router.replace(tab.route)}
              >
                <View style={styles.centerButtonWrapper}>
                  <LinearGradient
                    colors={['#31c9b1', '#2cbf9c', '#27b68a']}
                    style={styles.centerButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    {tab.icon}
                  </LinearGradient>
                </View>
                <Text style={styles.centerLabel}>{tab.name}</Text>
              </TouchableOpacity>
            );
          }

          const active = pathname === tab.route;

          return (
            <TouchableOpacity
              key={index}
              style={styles.tab}
              activeOpacity={0.8}
              onPress={() => router.replace(tab.route)}
            >
              {tab.icon}
              <Text
                style={[
                  styles.label,
                  active && {
                    color: "#20C997",
                    fontWeight: "700",
                  },
                ]}
              >
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'visible',
  },
  container: {
    height: 65,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 18,
    overflow: 'visible',
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  label: {
    marginTop: 5,
    fontSize: 12,
    color: "#9C9C9C",
    fontWeight: "500",
  },
  centerWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: -38,
    width: 80,
  },
  centerButtonWrapper: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 6,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 10,
    overflow: 'hidden',
  },
  centerButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 36,
  },
  centerLabel: {
    marginTop: 8,
    color: "#26b589",
    fontWeight: "700",
    fontSize: 13,
  },
});