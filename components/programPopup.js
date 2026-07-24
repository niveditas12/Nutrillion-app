import { Ionicons } from "@expo/vector-icons";
import {
  Dimensions,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

const ProgramPopup = ({
  visible,
  onClose,
  program,
  variant,
  formatPrice,
  getPriceWithGST,
  onPurchase,
  loading,
}) => {
  if (!program || !variant) {
    return null;
  }

  const features = program.ProgramFeatures || [
    "Personalized meal plans",
    "Expert guidance",
    "Progress tracking",
    "Dedicated support",
  ];

  const totalPrice = getPriceWithGST
    ? getPriceWithGST(variant.price, variant.gst_percentage)
    : variant.price;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          {/* Header */}
          <TouchableOpacity style={styles.close} onPress={onClose}>
            <Ionicons name="close" size={24} color="#666" />
          </TouchableOpacity>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>🌿 NUTRITION PROGRAM</Text>
            </View>

            <Text style={styles.title}>{program.name}</Text>

            <Text style={styles.desc}>
              {program.description || "Premium nutrition program designed for optimal health."}
            </Text>

            <View style={styles.line} />

            <Text style={styles.label}>SELECTED DURATION</Text>

            <View style={styles.duration}>
              <Text style={styles.month}>{variant.duration}</Text>
              {variant.gst_percentage > 0 && (
                <Text style={styles.save}>Incl. GST {variant.gst_percentage}%</Text>
              )}
            </View>

            <View style={styles.priceBox}>
              <View>
                <Text style={styles.price}>
                  {formatPrice ? formatPrice(totalPrice) : `₹${totalPrice}`}
                </Text>
                <Text style={styles.small}>
                  {variant.duration} plan
                </Text>
              </View>
              {variant.gst_percentage > 0 && (
                <View style={styles.discount}>
                  <Text style={styles.discountText}>
                    GST {variant.gst_percentage}%
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.label}>WHAT'S INCLUDED</Text>

            <View style={styles.features}>
              {features.slice(0, 5).map((feature, index) => (
                <Text key={index} style={styles.feature}>
                  ✓ {typeof feature === "string" ? feature : feature.feature_text}
                </Text>
              ))}
            </View>
            <TouchableOpacity
              style={[
                styles.payBtn,
                loading && styles.payBtnDisabled
              ]}
              onPress={onPurchase}
              disabled={loading}
            >
              <Text style={styles.payText}>
                {loading
                  ? "Processing..."
                  : `🔒 Proceed to Payment · ${formatPrice(totalPrice)}`
                }
              </Text>
            </TouchableOpacity>

            <Text style={styles.secure}>🛡 Secure Payment</Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalBox: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 30,
    maxHeight: "90%",
  },
  close: {
    position: "absolute",
    right: 15,
    top: 12,
    zIndex: 2,
    padding: 5,
  },
  tag: {
    backgroundColor: "#E7F8EF",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginTop: 10,
  },
  tagText: {
    color: "#0F9D58",
    fontSize: 11,
    fontWeight: "700",
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginTop: 15,
  },
  desc: {
    color: "#6B7280",
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  line: {
    height: 1,
    backgroundColor: "#ddd",
    marginVertical: 18,
  },
  label: {
    fontSize: 12,
    color: "#6B7280",
    marginBottom: 10,
    fontWeight: "600",
  },
  duration: {
    borderWidth: 1,
    borderColor: "#18B58A",
    padding: 10,
    borderRadius: 7,
    alignItems: "center",
    alignSelf: "flex-start",
  },
  month: {
    color: "#18B58A",
    fontWeight: "700",
  },
  save: {
    color: "#FF8C00",
    fontSize: 11,
  },
  priceBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 14,
    marginVertical: 18,
  },
  price: {
    fontSize: 22,
    fontWeight: "800",
  },
  small: {
    fontSize: 11,
    color: "#9CA3AF",
  },
  discount: {
    backgroundColor: "#FFF1D6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  discountText: {
    color: "#FF8C00",
    fontSize: 12,
  },
  features: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 18,
  },
  feature: {
    width: "48%",
    fontSize: 13,
    color: "#374151",
  },
  payBtn: {
    backgroundColor: "#16A34A",
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  payBtnDisabled: {
    opacity: 0.7,
  },
  payText: {
    color: "#fff",
    fontWeight: "700",
  },
  secure: {
    textAlign: "center",
    color: "#9CA3AF",
    marginTop: 14,
    fontSize: 12,
  },
});

export default ProgramPopup;