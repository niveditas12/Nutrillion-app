import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const PackageCheckoutScreen = () => {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Fixed Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#111" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={styles.headerPlaceholder} />
            </View>

            {/* Scrollable Content */}
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Selected Package */}
                <Text style={styles.sectionLabel}>SELECTED PACKAGE</Text>
                <View style={styles.packageCard}>
                    <View style={styles.packageIcon} />
                    <View style={{ flex: 1 }}>
                        <Text style={styles.packageName}>Complete Wellness</Text>
                        <Text style={styles.packageSub}>
                            3 Months • Comprehensive Care
                        </Text>
                        <Text style={styles.packageFeatures}>
                            12 Video Consultations{`\n`}Weekly Diet Plans
                        </Text>
                    </View>
                </View>

                {/* Offers */}
                <Text style={styles.sectionLabel}>OFFERS & BENEFITS</Text>
                <View style={styles.couponRow}>
                    <TextInput
                        placeholder="Enter coupon code"
                        style={styles.couponInput}
                    />
                    <TouchableOpacity>
                        <Text style={styles.applyText}>APPLY</Text>
                    </TouchableOpacity>
                </View>

                {/* Bill Details */}
                <Text style={styles.sectionLabel}>BILL DETAILS</Text>
                <View style={styles.billCard}>
                    <BillRow label="Item Total" value="₹4,999" />
                    <BillRow label="Taxes & Fees (18% GST)" value="₹899" />
                    <BillRow label="Discount" value="-₹0" green />

                    <View style={styles.divider} />

                    <BillRow label="To Pay" value="₹5,898" bold />
                </View>

                <Text style={styles.secureText}>Safe and secure payment</Text>

                <TouchableOpacity style={styles.payButton}>
                    <Text style={styles.payText}>Proceed to Pay</Text>
                </TouchableOpacity>

           
                {/* Bottom Padding */}
                <View style={{ height: height * 0.1 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

export default PackageCheckoutScreen;

/* ---------- Helper ---------- */

const BillRow = ({ label, value, bold, green }) => (
    <View style={styles.billRow}>
        <Text style={[styles.billLabel, bold && styles.bold]}>
            {label}
        </Text>
        <Text
            style={[
                styles.billValue,
                bold && styles.bold,
                green && { color: "#0f9d58" },
            ]}
        >
            {value}
        </Text>
    </View>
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
        borderBottomWidth: 1,
        borderBottomColor: "#f0f0f0",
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
        fontSize: 24,
        fontWeight: "700",
        color: "#111",
    },
    headerPlaceholder: {
        width: 34,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: 20,
        paddingBottom: 20,
    },
    sectionLabel: {
        fontSize: 16,
        fontWeight: "700",
        color: "#6b7280",
        marginBottom: 8,
    },
    packageCard: {
        flexDirection: "row",
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#e5e7eb",
        marginBottom: 20,
        gap: 12,
    },
    packageIcon: {
        width: 42,
        height: 42,
        borderRadius: 8,
        backgroundColor: "#ecfdf5",
    },
    packageName: {
        fontSize: 14,
        fontWeight: "700",
    },
    packageSub: {
        fontSize: 12,
        color: "#6b7280",
        marginVertical: 2,
    },
    packageFeatures: {
        fontSize: 12,
        color: "#374151",
        lineHeight: 16,
    },
    couponRow: {
        flexDirection: "row",
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 10,
        paddingHorizontal: 12,
        alignItems: "center",
        marginBottom: 20,
    },
    couponInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 12,
    },
    applyText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#16a34a",
    },
    billCard: {
        borderWidth: 1,
        borderColor: "#e5e7eb",
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
    },
    billRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    billLabel: {
        fontSize: 14,
        color: "#374151",
    },
    billValue: {
        fontSize: 13,
        color: "#111",
    },
    divider: {
        height: 1,
        backgroundColor: "#e5e7eb",
        marginVertical: 10,
    },
    bold: {
        fontWeight: "700",
    },
    secureText: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        marginTop: 6,
        marginBottom: 20,
    },
    payButton: {
        backgroundColor: "#16a34a",
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
        alignItems: "center",
        marginBottom: 16,
    },
    payText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
    footerText: {
        fontSize: 14,
        color: "#6b7280",
        textAlign: "center",
        marginTop: 6,
    },
});