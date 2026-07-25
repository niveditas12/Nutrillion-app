// import { Ionicons } from "@expo/vector-icons";
// import { usePathname, useRouter } from "expo-router";
// import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

// export default function BottomNavigator() {
//   const router = useRouter();
//   const pathname = usePathname();

//   const tabs = [
//     { name: "Home", icon: "home-outline", route: "/home" },
//     // { name: "Packages", icon: "cube-outline", route: "/packages" },
//         { name: "Academy", icon: "school-outline", route: "/mycoursesscreen" },

//     { name: "Appts", icon: "calendar-outline", route: "/myappoinments" },
//     // { name: "Academy", icon: "school-outline", route: "/academy" },
//     { name: "Reports", icon: "document-text-outline", route: "/testreport" },
//     { name: "Profile", icon: "person-outline", route: "/profile" },
//   ];

//   return (
//     <View style={styles.container}>
//       {tabs.map((tab) => {
//         const active = pathname === tab.route;
//         return (
//           <TouchableOpacity
//             key={tab.route}
//             style={styles.tab}
//             onPress={() => router.replace(tab.route)}
//           >
//             <Ionicons
//               name={tab.icon}
//               size={22}
//               color={active ? "#22C55E" : "#9CA3AF"}
//             />
//             <Text style={[styles.label, active && styles.active]}>
//               {tab.name}
//             </Text>
//           </TouchableOpacity>
//         );
//       })}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flexDirection: "row",
//     height: 70,
//     borderTopWidth: 1,
//     borderColor: "#E5E7EB",
//     backgroundColor: "#fff",
//     paddingBottom: 10,
//   },
//   tab: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   label: {
//     fontSize: 11,
//     color: "#9CA3AF",
//     marginTop: 4,
//   },
//   active: {
//     color: "#22C55E",
//     fontWeight: "600",
//   },
// });


import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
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

  return (
  <View style={[styles.wrapper, { paddingBottom: insets.bottom || 0 }]}>
    <View style={[styles.container]}>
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
    backgroundColor: "#F5F5F5",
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
    overflow: 'visible', // ✅ ADD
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
    overflow: 'hidden', // Important for borderRadius to work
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