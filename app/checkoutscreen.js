import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  Dimensions,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width, height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const CheckoutScreen = () => {
  const router = useRouter();

  const handlePayment = () => {
    alert("Payment successful! Your appointment is confirmed.");
    router.back();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#111" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={styles.headerRightPlaceholder} />
      </View>

      {/* Scrollable Content - Everything except header */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Appointment Summary */}
        <Text style={styles.sectionTitle}>Appointment Summary</Text>
        <View style={styles.card}>
          <View style={styles.doctorRow}>
            <View style={styles.avatar} />
            <View style={{ flex: 1 }}>
              <Text style={styles.doctorName}>Dr. Ananya Sharma</Text>
              <Text style={styles.doctorRole}>Senior Nutritionist</Text>

              <View style={styles.metaRow}>
                <View style={styles.metaItem}>
                  <Ionicons name="calendar-outline" size={14} color="#0f9d58" />
                  <Text style={styles.metaText}>Wed, 14 Aug</Text>
                </View>

                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={14} color="#0f9d58" />
                  <Text style={styles.metaText}>10:00 AM</Text>
                </View>

                <View style={styles.metaItem}>
                  <Ionicons name="videocam-outline" size={14} color="#0f9d58" />
                  <Text style={styles.metaText}>Video Call</Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Payment Details */}
        <Text style={styles.sectionTitle}>Payment Details</Text>
        <View style={[styles.card, styles.feeCard]}>
          <Row label="Consultation Fee" value="₹500.00" />
          <Row label="Service Charge" value="₹50.00" />
          <Row label="GST (18%)" value="₹99.00" />
          <View style={styles.divider} />
          <Row label="Total Payable" value="₹649.00" bold green />
        </View>

        {/* Payment Method */}
        <Text style={styles.sectionTitle}>Payment Method</Text>

        <PaymentOption
          icon="wallet-outline"
          label="UPI"
          subLabel="UPI (PhonePe / GPay)"
          selected
        />

        <PaymentOption
          icon="card-outline"
          label="Credit / Debit Card"
          subLabel="Pay with your card"
        />

        <PaymentOption
          icon="business-outline"
          label="Net Banking"
          subLabel="Direct bank transfer"
        />

        <PaymentOption
          icon="cash-outline"
          label="Cash on Delivery"
          subLabel="Pay after appointment"
        />

        {/* Terms & Conditions */}
        <View style={styles.termsContainer}>
          <Ionicons name="information-circle-outline" size={16} color="#0f9d58" />
          <Text style={styles.termsText}>
            By proceeding, you agree to our Terms of Service and Privacy Policy.
            The amount will be deducted from your selected payment method.
          </Text>
        </View>

        {/* Pay Button - Inside ScrollView */}
        <TouchableOpacity
          style={styles.payButton}
          onPress={handlePayment}
          activeOpacity={0.8}
        >
          <Text style={styles.payText}>Pay ₹649.00</Text>
          <Ionicons name="arrow-forward" size={18} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.footerText}>
          Payment is secure and encrypted. You will receive a confirmation
          email and SMS once the payment is completed.
        </Text>

        {/* Bottom Padding */}
        <View style={{ height: height * 0.1 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default CheckoutScreen;

/* ---------- Small Components ---------- */

const Row = ({ label, value, bold, green }) => (
  <View style={styles.row}>
    <Text style={[styles.rowLabel, bold && styles.bold]}>
      {label}
    </Text>
    <Text
      style={[
        styles.rowValue,
        bold && styles.bold,
        green && { color: "#0f9d58" },
      ]}
    >
      {value}
    </Text>
  </View>
);

const PaymentOption = ({ icon, label, subLabel, selected }) => (
  <TouchableOpacity
    style={[
      styles.paymentOption,
      selected && styles.paymentSelected,
    ]}
    activeOpacity={0.7}
  >
    <View style={styles.paymentIconContainer}>
      <Ionicons name={icon} size={20} color="#0f9d58" />
    </View>
    <View style={{ flex: 1, marginLeft: 12 }}>
      <Text style={styles.paymentLabel}>{label}</Text>
      {subLabel && (
        <Text style={styles.paymentSubLabel}>{subLabel}</Text>
      )}
    </View>
    <Ionicons
      name={selected ? "radio-button-on" : "radio-button-off"}
      size={20}
      color="#0f9d58"
    />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
    paddingVertical: height * 0.030

  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 15,
    backgroundColor: "#fff",
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f6fbf9",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#111",
  },
  headerRightPlaceholder: {
    width: 40,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f1724",
    marginBottom: 12,
    marginTop: 5,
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
  doctorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#d1fae5",
    marginRight: 16,
    borderWidth: 2,
    borderColor: "#0f9d58",
  },
  doctorName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 2,
  },
  doctorRole: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F0FDF4",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  metaText: {
    fontSize: 12,
    color: "#0f9d58",
    fontWeight: "500",
  },
  feeCard: {
    backgroundColor: "#f6fbf9",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  rowLabel: {
    fontSize: 14,
    color: "#374151",
  },
  rowValue: {
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  bold: {
    fontWeight: "700",
  },
  divider: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 12,
  },
  paymentOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 12,
    backgroundColor: "#FFF",
  },
  paymentIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
  },
  paymentSelected: {
    borderColor: "#0f9d58",
    backgroundColor: "#ecfdf5",
  },
  paymentLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#111827",
  },
  paymentSubLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
  },
  termsContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#F0FDF4",
    padding: 14,
    borderRadius: 10,
    gap: 10,
    marginTop: 20,
    marginBottom: 24,
  },
  termsText: {
    fontSize: 12,
    color: "#0f9d58",
    flex: 1,
    lineHeight: 16,
  },
  payButton: {
    backgroundColor: "#0f9d58",
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 16,
    shadowColor: "#0f9d58",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  payText: {
    color: "#fff",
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