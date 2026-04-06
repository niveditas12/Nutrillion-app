import { Ionicons } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function BottomNavigator() {
  const router = useRouter();
  const pathname = usePathname();

  const tabs = [
    { name: "Home", icon: "home-outline", route: "/home" },
    { name: "Packages", icon: "cube-outline", route: "/packages" },
    { name: "Appts", icon: "calendar-outline", route: "/myappoinments" },
    // { name: "Academy", icon: "school-outline", route: "/academy" },
    { name: "Reports", icon: "document-text-outline", route: "/testreport" },
    { name: "Profile", icon: "person-outline", route: "/profile" },
  ];

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = pathname === tab.route;
        return (
          <TouchableOpacity
            key={tab.route}
            style={styles.tab}
            onPress={() => router.replace(tab.route)}
          >
            <Ionicons
              name={tab.icon}
              size={22}
              color={active ? "#22C55E" : "#9CA3AF"}
            />
            <Text style={[styles.label, active && styles.active]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    height: 70,
    borderTopWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#fff",
    paddingBottom: 10,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 11,
    color: "#9CA3AF",
    marginTop: 4,
  },
  active: {
    color: "#22C55E",
    fontWeight: "600",
  },
});
