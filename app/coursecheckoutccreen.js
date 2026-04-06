import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Image,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const CheckoutScreen = () => {
  const [selected, setSelected] = useState("upi");
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 24 }} /> 
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Order Summary</Text>

        <View style={styles.orderCard}>
          <Image
            source={require("../assets/images/login.png")}
            style={styles.courseImg}
          />

          <View style={styles.courseDetails}>
            <Text style={styles.courseTitle} numberOfLines={2}>
              Weight Management & Diet Planning Certification
            </Text>
            <Text style={styles.instructor}>Dr. Priya Desai</Text>
            <Text style={styles.price}>₹1,499</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.couponBox}>
          <View style={styles.couponLeft}>
            <Ionicons name="pricetag-outline" size={20} color="#18B58A" />
            <Text style={styles.couponText}>Apply Coupon / Offers</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Payment Method</Text>

        <TouchableOpacity
          style={[
            styles.paymentCard,
            selected === "upi" && styles.activePayment,
          ]}
          onPress={() => setSelected("upi")}
        >
          <View style={styles.paymentLeft}>
            <Ionicons name="phone-portrait-outline" size={20} color="#555" />
            <Text style={styles.paymentText}>
              UPI (GPay, PhonePe, Paytm)
            </Text>
          </View>

          <View style={styles.radioOuter}>
            {selected === "upi" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentCard,
            selected === "card" && styles.activePayment,
          ]}
          onPress={() => setSelected("card")}
        >
          <View style={styles.paymentLeft}>
            <Ionicons name="card-outline" size={20} color="#555" />
            <Text style={styles.paymentText}>
              Credit / Debit Card
            </Text>
          </View>

          <View style={styles.radioOuter}>
            {selected === "card" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentCard,
            selected === "net" && styles.activePayment,
          ]}
          onPress={() => setSelected("net")}
        >
          <View style={styles.paymentLeft}>
            <Ionicons name="business-outline" size={20} color="#555" />
            <Text style={styles.paymentText}>Net Banking</Text>
          </View>

          <View style={styles.radioOuter}>
            {selected === "net" && <View style={styles.radioInner} />}
          </View>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>Price Breakdown</Text>

        <View style={styles.priceCard}>
          <View style={styles.row}>
            <Text style={styles.gray}>Course Price</Text>
            <Text style={styles.gray}>₹1,499</Text>
          </View>

          <View style={styles.row}>
            <Text style={styles.gray}>Taxes & Fees</Text>
            <Text style={styles.gray}>₹0</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.row}>
            <Text style={styles.total}>Amount to Pay</Text>
            <Text style={styles.totalGreen}>₹1,499</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomContainer}>
        <TouchableOpacity style={styles.payBtn}>
          <Ionicons name="lock-closed" size={18} color="#FFF" />
          <Text style={styles.payText}> Pay ₹1,499</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  backButton: {
    padding: 4,
    width: 24,
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#000",
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 16,
    marginBottom: 12,
    color: "#000",
  },

  orderCard: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  courseImg: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 16,
  },

  courseDetails: {
    flex: 1,
  },

  courseTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
    marginBottom: 4,
  },

  instructor: {
    fontSize: 12,
    color: "#777",
    marginBottom: 4,
  },

  price: {
    color: "#18B58A",
    fontWeight: "700",
    fontSize: 16,
  },

  couponBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  couponLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  couponText: {
    marginLeft: 12,
    fontSize: 14,
    color: "#000",
  },

  paymentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  activePayment: {
    backgroundColor: "#EAF7F2",
    borderWidth: 1,
    borderColor: "#18B58A",
  },

  paymentLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  paymentText: {
    marginLeft: 12,
    fontSize: 14,
    color: "#000",
  },

  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#18B58A",
    alignItems: "center",
    justifyContent: "center",
  },

  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#18B58A",
  },

  priceCard: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 8,
  },

  gray: {
    color: "#777",
    fontSize: 14,
  },

  divider: {
    height: 1,
    backgroundColor: "#F0F0F0",
    marginVertical: 8,
  },

  total: {
    fontWeight: "700",
    fontSize: 16,
    color: "#000",
  },

  totalGreen: {
    fontWeight: "700",
    fontSize: 16,
    color: "#18B58A",
  },

  bottomContainer: {
    backgroundColor: "#FFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
  },

  payBtn: {
    flexDirection: "row",
    backgroundColor: "#18B58A",
    padding: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  payText: {
    color: "#FFF",
    fontWeight: "700",
    fontSize: 16,
  },
});

export default CheckoutScreen;