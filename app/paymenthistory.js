import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { getMyPurchases } from "../apis/api";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const getHeaderPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 0; // iPhone: no extra padding
  } else {
    return STATUSBAR_HEIGHT + 8; // Android: with padding
  }
};

// ✅ Platform-specific scroll paddingTop (Sirf iPhone ke liye 60)
const getScrollPaddingTop = () => {
  if (Platform.OS === 'ios') {
    return 30; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 0; // Android: ~100px
  }
};

const PaymentHistoryScreen = () => {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState("Appointments");
    const [purchases, setPurchases] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const TABS = ["Appointments", "Packages"];

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const response = await getMyPurchases();

            if (response.status && response.data) {
                setPurchases(response.data.purchases || []);
                setAppointments(response.data.appointmentHistory || []);
            } else if (response.status) {
                setPurchases(response.purchases || []);
                setAppointments(response.appointmentHistory || []);
            }
            setError(null);
        } catch (err) {
            setError("Failed to load payment history");
            console.error("Error fetching history:", err);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
            }) + ' • ' + date.toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (error) {
            return dateString;
        }
    };

    const formatCurrency = (amount) => {
        if (!amount) return '₹0';
        const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
        return `₹${numAmount.toLocaleString('en-IN')}`;
    };

    const getPaymentStatusStyle = (status) => {
        if (status === 'success' || status === 'Successful') return 'success';
        if (status === 'pending' || status === 'Pending') return 'pending';
        if (status === 'failed' || status === 'Failed') return 'failed';
        return 'pending';
    };

    const PackageCard = ({ purchase }) => {
        const latestPayment = purchase.payment_history && purchase.payment_history.length > 0
            ? purchase.payment_history[0]
            : null;

        const paymentStatus = latestPayment?.payment_status || purchase.payment_status || 'pending';
        const displayAmount = latestPayment?.amount || purchase.total_amount || purchase.amount || '0';
        const transactionId = latestPayment?.transaction_id || purchase.transaction_id || 'N/A';

        return (
            <View style={styles.card}>
                <View style={styles.row}>
                    <View style={styles.left}>
                        <View style={[styles.iconBox, { backgroundColor: '#F0FDF4' }]}>
                            <Ionicons name="cube-outline" size={18} color="#7C3AED" />
                        </View>

                        <View style={styles.titleContainer}>
                            <Text style={styles.title} numberOfLines={1}>
                                {purchase.metadata?.program_name || purchase.program?.name || "Health Program"}
                            </Text>
                            <Text style={styles.date}>
                                {formatDate(purchase.createdAt)}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.amount}>
                        {formatCurrency(displayAmount)}
                    </Text>
                </View>

                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="calendar-outline" size={14} color="#666" />
                        <Text style={styles.detailText}>
                            {purchase.metadata?.variant_duration || purchase.variant?.duration || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="card-outline" size={14} color="#666" />
                        <Text style={styles.detailText}>
                            {purchase.payment_method || 'N/A'}
                        </Text>
                    </View>
                </View>

                <View style={styles.bottomRow}>
                    <Text style={styles.txn}>TXN: #{transactionId.slice(-8)}</Text>

                    <View
                        style={[
                            styles.statusPill,
                            paymentStatus === 'pending' && styles.pending,
                            paymentStatus === 'completed' && styles.success,
                            paymentStatus === 'failed' && styles.failed,
                        ]}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                paymentStatus === 'pending' && { color: "#F59E0B" },
                                paymentStatus === 'completed' && { color: "#16A34A" },
                                paymentStatus === 'failed' && { color: "#EF4444" },
                            ]}
                        >
                            {paymentStatus === 'completed' ? 'Successful' :
                                paymentStatus === 'pending' ? 'Pending' : paymentStatus}
                        </Text>
                    </View>
                </View>

                {latestPayment?.invoice_number && (
                    <View style={styles.invoiceRow}>
                        <Text style={styles.invoiceText}>
                            Invoice: {latestPayment.invoice_number}
                        </Text>
                    </View>
                )}
            </View>
        );
    };

    const AppointmentCard = ({ appointment }) => {
        const paymentDetail = appointment.paymentDetails && appointment.paymentDetails.length > 0
            ? appointment.paymentDetails[appointment.paymentDetails.length - 1]
            : null;

        const paymentStatus = paymentDetail?.status || appointment.payment_status || 'pending';
        const amount = paymentDetail?.amount ? (paymentDetail.amount / 100) : 0;

        return (
            <View style={styles.card}>
                <View style={styles.row}>
                    <View style={styles.left}>
                        <View style={[styles.iconBox, { backgroundColor: '#EFF6FF' }]}>
                            <Ionicons name="calendar-outline" size={18} color="#10B981" />
                        </View>

                        <View style={styles.titleContainer}>
                            <Text style={styles.title} numberOfLines={1}>
                                {appointment.name || "Appointment"}
                            </Text>
                            <Text style={styles.date}>
                                {formatDate(appointment.createdAt)}
                            </Text>
                        </View>
                    </View>

                    <Text style={styles.amount}>
                        {amount > 0 ? formatCurrency(amount) : '₹0'}
                    </Text>
                </View>

                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <Ionicons name="calendar-outline" size={14} color="#666" />
                        <Text style={styles.detailText}>
                            {appointment.appointment_date || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons name="time-outline" size={14} color="#666" />
                        <Text style={styles.detailText}>
                            {appointment.appointment_time || 'N/A'}
                        </Text>
                    </View>
                    <View style={styles.detailItem}>
                        <Ionicons
                            name={appointment.mode_consultation === 'video' ? "videocam-outline" :
                                appointment.mode_consultation === 'audio' ? "call-outline" : "chatbubble-outline"}
                            size={14}
                            color="#666"
                        />
                        <Text style={styles.detailText}>
                            {appointment.mode_consultation || 'N/A'}
                        </Text>
                    </View>
                </View>

                <View style={styles.bottomRow}>
                    <Text style={styles.txn}>ID: #{appointment.id}</Text>

                    <View
                        style={[
                            styles.statusPill,
                            paymentStatus === 'created' && styles.pending,
                            paymentStatus === 'success' && styles.success,
                            paymentStatus === 'pending' && styles.pending,
                            paymentStatus === 'failed' && styles.failed,
                        ]}
                    >
                        <Text
                            style={[
                                styles.statusText,
                                (paymentStatus === 'created' || paymentStatus === 'pending') && { color: "#F59E0B" },
                                paymentStatus === 'success' && { color: "#16A34A" },
                                paymentStatus === 'failed' && { color: "#EF4444" },
                            ]}
                        >
                            {paymentStatus === 'success' ? 'Successful' :
                                paymentStatus === 'created' ? 'Pending' :
                                    paymentStatus === 'pending' ? 'Pending' : paymentStatus}
                        </Text>
                    </View>
                </View>

                {appointment.purpose && appointment.purpose !== 'Text' && (
                    <View style={styles.purposeRow}>
                        <Text style={styles.purposeText} numberOfLines={1}>
                            {appointment.purpose}
                        </Text>
                    </View>
                )}
            </View>
        );
    };

    const renderContent = () => {
        if (loading) {
            return (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#10B981" />
                </View>
            );
        }

        if (error) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={fetchHistory}>
                        <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        const data = activeTab === "Packages" ? purchases : appointments;

        if (data.length === 0) {
            return (
                <View style={styles.centerContainer}>
                    <Ionicons
                        name={activeTab === "Packages" ? "cube-outline" : "calendar-outline"}
                        size={60}
                        color="#CCC"
                    />
                    <Text style={styles.emptyText}>
                        No {activeTab.toLowerCase()} found
                    </Text>
                </View>
            );
        }

        return data.map((item) => (
            activeTab === "Packages" ?
                <PackageCard key={`purchase-${item.id}`} purchase={item} /> :
                <AppointmentCard key={`appointment-${item.id}`} appointment={item} />
        ));
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#111" />
                    </TouchableOpacity>
                    <View style={styles.headerCenter}>
                        <Text style={styles.headerTitle}>Payment History</Text>
                    </View>
                    <View style={styles.headerRight} />
                </View>

                <View style={styles.tabsWrapper}>
                    <View style={styles.tabs}>
                        {TABS.map((tab) => (
                            <TouchableOpacity
                                key={tab}
                                style={[
                                    styles.tab,
                                    tab === activeTab && styles.activeTab,
                                ]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        tab === activeTab && styles.activeTabText,
                                    ]}
                                >
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {renderContent()}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default PaymentHistoryScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
},
    container: {
    flex: 1,
    backgroundColor: "#FFF",
    position: 'relative',
},
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 50,
        minHeight: 300,
    },

  header: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    zIndex: 10, 
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
    paddingBottom: 10,
    backgroundColor: "#FFF", 
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
  },
  backButton: {
    width: 34, 
    height: 34, 
    borderRadius: 17, 
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
},
    headerCenter: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontWeight: "700",
        fontSize: 24,
        color: "#111",
    },
    headerRight: {
        width: 34, 
    },
tabsWrapper: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    marginTop: getHeaderPaddingTop() + 70, // ✅ Platform-specific
  },
    tabs: {
        flexDirection: "row",
        gap: 10,
    },
    tab: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        backgroundColor: "#ECFDF5",
        borderRadius: 20,
    },
    activeTab: {
        backgroundColor: "#10B981",
    },
    tabText: {
        fontSize: 14,
        fontWeight: "600",
        color: "#10B981",
    },
    activeTabText: {
        color: "#FFF",
    },

   scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingBottom: 30,
    flexGrow: 1,
  },

    card: {
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: "#F1F5F9",
    },
    row: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    left: {
        flexDirection: "row",
        gap: 10,
        flex: 1,
        marginRight: 10,
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: "#F8FAFC",
        alignItems: "center",
        justifyContent: "center",
    },
    titleContainer: {
        flex: 1,
    },
    title: {
        fontSize: 16,
        fontWeight: "700",
        color: "#111",
        marginBottom: 8,
    },
    date: {
        fontSize: 12,
        color: "#6B7280",
    },
    amount: {
        fontSize: 12,
        fontWeight: "700",
        color: "#111",
    },
    detailsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginBottom: 10,
    },
    detailItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
    },
    detailText: {
        fontSize: 14,
        color: "#666",
    },
    bottomRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderTopWidth: 1,
        borderTopColor: "#F0F0F0",
        paddingTop: 12,
    },
    txn: {
        fontSize: 12,
        color: "#9CA3AF",
    },
    invoiceRow: {
        marginTop: 6,
        paddingTop: 6,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F0",
    },
    invoiceText: {
        fontSize: 10,
        color: "#888",
    },
    purposeRow: {
        marginTop: 6,
        paddingTop: 6,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F0",
    },
    purposeText: {
        fontSize: 12,
        color: "#888",
        fontStyle: 'italic',
    },

    /* Status */
    statusPill: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 20,
    },
    success: {
        backgroundColor: "#ECFDF5",
    },
    pending: {
        backgroundColor: "#FFF7ED",
    },
    failed: {
        backgroundColor: "#FEF2F2",
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
    },
    errorText: {
        fontSize: 16,
        color: "#FF3B30",
        textAlign: "center",
        marginBottom: 16,
    },
    retryBtn: {
        backgroundColor: "#10B981",
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryBtnText: {
        color: "#FFF",
        fontSize: 16,
        fontWeight: "600",
    },
    emptyText: {
        fontSize: 16,
        color: "#999",
        marginTop: 12,
    },
});