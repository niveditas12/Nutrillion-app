// app/purchases.jsx

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const Purchases = () => {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.fixedHeader}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <Ionicons name="chevron-back" size={20} color="#111" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Purchases & Plans</Text>

          <View style={{ width: 34 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Active Plan */}
          <Text style={styles.sectionTitle}>Active Plan</Text>

          <View style={styles.activeCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.planTitle}>
                Premium Wellness Plan
              </Text>

              <View style={styles.activeBadge}>
                <Text style={styles.activeText}>ACTIVE</Text>
              </View>
            </View>

            <Text style={styles.price}>
              $29.99 <Text style={styles.month}>/ month</Text>
            </Text>

            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" size={16} color="#59B96A" />
              <Text style={styles.bulletText}>
                Personalized Weekly Diet Plans
              </Text>
            </View>

            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" size={16} color="#59B96A" />
              <Text style={styles.bulletText}>
                4 Consultations per month
              </Text>
            </View>

            <View style={styles.bulletRow}>
              <Ionicons name="checkmark-circle" size={16} color="#59B96A" />
              <Text style={styles.bulletText}>
                24/7 Priority Chat Support
              </Text>
            </View>

            <View style={styles.bottomRow}>
              <Text style={styles.renewText}>
                Renews on Oct 15, 2023
              </Text>

              <TouchableOpacity style={styles.manageBtn}>
                <Text style={styles.manageText}>Manage Plan</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Upgrades */}
          <Text style={styles.sectionTitle}>
            Available Upgrades
          </Text>

          <View style={styles.optionCard}>
            <View style={styles.iconBox}>
              <Ionicons name="people-outline" size={18} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>
                Family Wellness Plan
              </Text>
              <Text style={styles.optionSub}>
                $49.99 / month • Up to 4 members
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color="#999" />
          </View>

          <View style={styles.optionCard}>
            <View style={styles.iconBox}>
              <Ionicons name="fitness-outline" size={18} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>
                Athlete Performance
              </Text>
              <Text style={styles.optionSub}>
                $39.99 / month • Sports nutrition
              </Text>
            </View>

            <Ionicons name="chevron-forward" size={18} color="#999" />
          </View>

          {/* Add-ons */}
          <Text style={styles.sectionTitle}>Add-ons</Text>

          <View style={styles.optionCard}>
            <View style={styles.iconBox}>
              <Ionicons name="call-outline" size={18} />
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.optionTitle}>
                Extra 1-on-1 Session
              </Text>
              <Text style={styles.optionSub}>
                $15.00 / session
              </Text>
            </View>

            <TouchableOpacity style={styles.addBtn}>
              <Text style={styles.addText}>Add</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

export default Purchases;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F7F7",
    paddingVertical: height * 0.03,
  },

  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    height: 82,
    paddingTop: 40,
    paddingHorizontal: HORIZONTAL_PADDING,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F7F7F7",
  },

  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },

  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
  },

  scrollContent: {
    paddingTop: 95,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 30,
  },

  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
    marginTop: 12,
  },

  activeCard: {
    borderWidth: 1,
    borderColor: "#59B96A",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#fff",
    marginBottom: 18,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  planTitle: {
    fontSize: 14,
    fontWeight: "600",
  },

  activeBadge: {
    backgroundColor: "#E6F6EA",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },

  activeText: {
    fontSize: 10,
    color: "#59B96A",
    fontWeight: "700",
  },

  price: {
    fontSize: 20,
    fontWeight: "700",
    color: "#59B96A",
    marginVertical: 6,
  },

  month: {
    fontSize: 12,
    color: "#999",
    fontWeight: "400",
  },

  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
  },

  bulletText: {
    marginLeft: 6,
    fontSize: 12,
    color: "#444",
  },

  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },

  renewText: {
    fontSize: 11,
    color: "#999",
  },

  manageBtn: {
    backgroundColor: "#F1F1F1",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },

  manageText: {
    fontSize: 11,
    fontWeight: "600",
  },

  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ECECEC",
    marginBottom: 10,
  },

  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#F3F3F3",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  optionTitle: {
    fontSize: 13,
    fontWeight: "600",
  },

  optionSub: {
    fontSize: 11,
    color: "#999",
    marginTop: 2,
  },

  addBtn: {
    backgroundColor: "#59B96A",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },

  addText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
});