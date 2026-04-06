import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Platform,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import RazorpayCheckout from 'react-native-razorpay';
import { createPurchaseOrder, verifyPurchasePayment } from "../apis/api";
import { useToast } from "../components/contexts/ToastContext";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const PackageDetailsScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [purchaseId, setPurchaseId] = useState(null);
    const [isPaymentInProgress, setIsPaymentInProgress] = useState(false);

    const [packageData, setPackageData] = useState({
        programId: params.programId,
        programName: params.programName,
        programType: params.programType,
        programDescription: params.programDescription,
        programImage: params.programImage,
        requiresSignature: params.requiresSignature === 'true',
        isActive: params.isActive === 'true',
        displayOrder: parseInt(params.displayOrder || '0'),
        variantId: params.variantId,
        variantDuration: params.variantDuration,
        variantPrice: params.variantPrice,
        variantGstIncluded: params.variantGstIncluded === 'true',
        variantGstPercentage: params.variantGstPercentage,
        baseUrl: params.baseUrl || '',
        programFeatures: params.programFeatures ? JSON.parse(params.programFeatures) : [],
        allVariants: params.allVariants ? JSON.parse(params.allVariants) : []
    });

    // Add cleanup effect
    useEffect(() => {
        return () => {
            // Cleanup when component unmounts
            if (isPaymentInProgress) {
                showToast("Payment cancelled", "info");
            }
        };
    }, [isPaymentInProgress]);

    const calculatePrices = () => {
        const basePrice = parseFloat(packageData.variantPrice);
        const gstPercentage = parseFloat(packageData.variantGstPercentage);
        const gstAmount = packageData.variantGstIncluded ? 0 : (basePrice * gstPercentage / 100);
        const totalPrice = packageData.variantGstIncluded ? basePrice : basePrice + gstAmount;
        const originalPrice = basePrice * 1.3;

        return {
            basePrice,
            gstAmount,
            totalPrice,
            originalPrice,
            discountPercentage: Math.round(((originalPrice - basePrice) / originalPrice) * 100)
        };
    };

    const formatPrice = (price) => {
        return `₹${parseFloat(price).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const prices = calculatePrices();

    const handleBackPress = () => {
        if (!loading && !verifying) {
            router.back();
        }
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (typeof document === "undefined") {
                resolve(false);
                return;
            }

            if (window.Razorpay) {
                resolve(true);
                return;
            }

            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.async = true;

            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);

            document.body.appendChild(script);
        });
    };

    const handleRazorpayPayment = async (
        orderId,
        amount,
        purchaseId
    ) => {
        setLoading(true);
        setIsPaymentInProgress(true);

        const options = {
            key: "rzp_live_mXbMcDGpxyATqU",
            amount: Math.round(parseFloat(amount) * 100),
            currency: "INR",
            name: "Nutrillion",
            description: `${packageData.programName} - ${packageData.variantDuration}`,
            order_id: orderId,
            prefill: {
                name: "Customer Name",
                email: "customer@example.com",
                contact: "9999999999",
            },
            theme: { color: "#0f9d58" },
            handler: async (response) => {
                try {
                    setVerifying(true);
                    setIsPaymentInProgress(false);

                    const verificationData = {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                        purchase_id: parseInt(purchaseId),
                    };

                    const verifyResponse = await verifyPurchasePayment(verificationData);

                    if (verifyResponse?.status === true) {
                        showToast("Payment Successful! Your purchase is confirmed 🎉", "success");

                        setTimeout(() => {
                            router.replace({
                                pathname: "/home",
                                params: {
                                    purchaseId,
                                    programName: packageData.programName,
                                    amount: formatPrice(prices.totalPrice),
                                },
                            });
                        }, 1200);
                    } else {
                        showToast(
                            verifyResponse?.message || "Payment verification failed. Please contact support.",
                            "error"
                        );
                        setLoading(false);
                        setVerifying(false);
                    }
                } catch (err) {
                    console.error("Payment verification error:", err);
                    showToast(
                        err?.message || "Payment verification failed. Please contact support.",
                        "error"
                    );
                    setLoading(false);
                    setVerifying(false);
                }
            },
            modal: {
                ondismiss: () => {
                    setLoading(false);
                    setVerifying(false);
                    setIsPaymentInProgress(false);
                    showToast("Payment cancelled", "info");
                },
            },
        };

        if (Platform.OS === "web") {
            const loaded = await loadRazorpayScript();
            if (!loaded) {
                showToast("Razorpay SDK failed to load", "error");
                setLoading(false);
                setIsPaymentInProgress(false);
                return;
            }

            const rzp = new window.Razorpay(options);
            rzp.open();
        } else {
            RazorpayCheckout.open(options)
                .then(options.handler)
                .catch((error) => {
                    setLoading(false);
                    setVerifying(false);
                    setIsPaymentInProgress(false);
                    // Don't show error for cancellation
                    if (error.code === 0) {
                        showToast("Payment cancelled", "info");
                    } else {
                        showToast(
                            error.description || "Payment failed. Please try again.",
                            "error"
                        );
                    }
                });
        }
    };

    const handleBuyPackage = async () => {
        try {
            setLoading(true);

            const orderData = {
                program_id: parseInt(packageData.programId),
                variant_id: parseInt(packageData.variantId),
                payment_method: "razorpay",
                auto_renew: true
            };
            const response = await createPurchaseOrder(orderData);

            if (response.status === true) {
                const purchaseId = response.data.purchase_id || response.data.id;
                const razorpayOrderId = response.data.order_id || response.data.razorpay_order_id;

                setPurchaseId(purchaseId);
                await handleRazorpayPayment(
                    razorpayOrderId,
                    prices.totalPrice,
                    purchaseId
                );
            } else {
                showToast(response.message || "Failed to create order. Please try again.", "error");
                setLoading(false);
            }
        } catch (error) {
            console.error("Error creating order:", error);
            showToast(error.message || "Something went wrong. Please try again.", "error");
            setLoading(false);
        }
    };

    const getFeatures = () => {
        const features = [];
        features.push({
            icon: "time-outline",
            title: `${packageData.variantDuration} Validity`,
            desc: `Access all benefits for ${packageData.variantDuration.toLowerCase()} from purchase.`
        });

        switch (packageData.programType) {
            case 'signature':
                features.push({
                    icon: "flask-outline",
                    title: "Genetic Testing Included",
                    desc: "Comprehensive DNA analysis for personalized recommendations."
                });
                break;
            case 'starter':
                features.push({
                    icon: "restaurant-outline",
                    title: "Basic Diet Plan",
                    desc: "Personalized meal plans based on your goals."
                });
                break;
            case 'subscription':
                features.push({
                    icon: "refresh-outline",
                    title: "Monthly Renewal",
                    desc: "Auto-renewal with continuous support."
                });
                break;
            default:
                features.push({
                    icon: "videocam-outline",
                    title: "Nutritionist Consultations",
                    desc: "1-on-1 video calls with expert nutritionists."
                });
        }

        if (packageData.programFeatures && packageData.programFeatures.length > 0) {
            packageData.programFeatures.slice(0, 2).forEach((feature, index) => {
                if (feature.name) {
                    features.push({
                        icon: "checkmark-circle-outline",
                        title: feature.name,
                        desc: feature.description || "Included in this package"
                    });
                }
            });
        }

        if (packageData.requiresSignature) {
            features.push({
                icon: "document-text-outline",
                title: "Signature Required",
                desc: "Digital signature needed for program confirmation."
            });
        }

        return features;
    };

    const features = getFeatures();

    if (verifying) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#0f9d58" />
                    <Text style={styles.verifyingText}>Verifying payment...</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={handleBackPress}
                    style={[styles.backButton, (loading || verifying) && styles.disabledBackButton]}
                    disabled={loading || verifying}
                >
                    <Ionicons name="arrow-back" size={24} color={loading || verifying ? "#999" : "#111"} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Package Details</Text>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.packageCard}>
                    {packageData.programImage && packageData.programImage !== '' && (
                        <Image
                            source={{
                                uri: packageData.programImage.startsWith('http')
                                    ? packageData.programImage
                                    : packageData.baseUrl + packageData.programImage
                            }}
                            style={styles.detailImage}
                            resizeMode="cover"
                        />
                    )}

                    <Text style={styles.packageTitle}>{packageData.programName}</Text>
                    <Text style={styles.packageDesc}>{packageData.programDescription}</Text>

                    <View style={styles.priceRow}>
                        <Text style={styles.finalPrice}>{formatPrice(prices.totalPrice)}</Text>
                    </View>

                    <Text style={styles.durationText}>Duration: {packageData.variantDuration}</Text>

                    {packageData.programType && (
                        <View style={styles.typeBadge}>
                            <Text style={styles.typeBadgeText}>
                                {packageData.programType.charAt(0).toUpperCase() + packageData.programType.slice(1)} Program
                            </Text>
                        </View>
                    )}
                </View>

                <Text style={styles.sectionTitle}>What's Included</Text>

                {features.map((feature, index) => (
                    <IncludedItem
                        key={index}
                        icon={feature.icon}
                        title={feature.title}
                        desc={feature.desc}
                    />
                ))}

                <Text style={styles.sectionTitle}>Price Breakdown</Text>

                <View style={styles.breakdownCard}>
                    <BreakRow label="Package Base Price" value={formatPrice(prices.basePrice)} />

                    {!packageData.variantGstIncluded && (
                        <BreakRow
                            label={`GST (${packageData.variantGstPercentage}%)`}
                            value={formatPrice(prices.gstAmount)}
                        />
                    )}

                    <View style={styles.divider} />

                    <BreakRow label="Total Amount" value={formatPrice(prices.totalPrice)} bold />

                    {packageData.variantGstIncluded ? (
                        <Text style={styles.gstNote}>*GST included in price</Text>
                    ) : (
                        <Text style={styles.gstNote}>*GST @ {packageData.variantGstPercentage}% extra</Text>
                    )}
                </View>

                <TouchableOpacity
                    style={[styles.buyButton, (loading || verifying) && styles.disabledButton]}
                    onPress={handleBuyPackage}
                    activeOpacity={0.8}
                    disabled={loading || verifying}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Text style={styles.buyText}>Buy Package - {formatPrice(prices.totalPrice)}</Text>
                            <Ionicons name="arrow-forward" size={18} color="#fff" />
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};

export default PackageDetailsScreen;

const IncludedItem = ({ icon, title, desc }) => (
    <View style={styles.includedRow}>
        <View style={styles.iconBox}>
            <Ionicons name={icon} size={18} color="#0f9d58" />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={styles.includedTitle}>{title}</Text>
            <Text style={styles.includedDesc}>{desc}</Text>
        </View>
    </View>
);

const BreakRow = ({ label, value, bold, green }) => (
    <View style={styles.breakRow}>
        <Text style={[styles.breakLabel, bold && styles.bold]}>
            {label}
        </Text>
        <Text
            style={[
                styles.breakValue,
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
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        paddingBottom: 15,
        backgroundColor: "#fff",
        gap: 12,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#f6fbf9",
        alignItems: "center",
        justifyContent: "center",
    },
    disabledBackButton: {
        backgroundColor: "#f0f0f0",
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: "700",
        color: "#111",
    },
    centerContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    verifyingText: {
        marginTop: 12,
        fontSize: 16,
        color: "#666",
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: 20,
        paddingBottom: 20,
    },
    packageCard: {
        backgroundColor: "#ecfdf5",
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#a7f3d0",
        position: "relative",
    },
    detailImage: {
        width: "100%",
        height: 180,
        borderRadius: 12,
        marginBottom: 12,
    },
    packageTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#065f46",
        marginBottom: 8,
    },
    packageDesc: {
        fontSize: 14,
        color: "#065f46",
        lineHeight: 20,
        marginBottom: 16,
    },
    priceRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
        marginBottom: 8,
    },
    finalPrice: {
        fontSize: 24,
        fontWeight: "800",
        color: "#065f46",
    },
    durationText: {
        fontSize: 14,
        color: "#065f46",
        fontWeight: "600",
        marginTop: 4,
    },
    typeBadge: {
        backgroundColor: "#E8F5E9",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        alignSelf: "flex-start",
        marginTop: 8,
    },
    typeBadgeText: {
        fontSize: 12,
        color: "#0f9d58",
        fontWeight: "600",
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: "700",
        color: "#0f1724",
        marginBottom: 12,
        marginTop: 5,
    },
    includedRow: {
        flexDirection: "row",
        gap: 12,
        marginBottom: 16,
        backgroundColor: "#FFF",
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: "#ecfdf5",
        alignItems: "center",
        justifyContent: "center",
    },
    includedTitle: {
        fontSize: 15,
        fontWeight: "600",
        color: "#111827",
        marginBottom: 4,
    },
    includedDesc: {
        fontSize: 13,
        color: "#6B7280",
        lineHeight: 18,
    },
    breakdownCard: {
        backgroundColor: "#f9fafb",
        borderRadius: 16,
        padding: 20,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: "#E5E7EB",
    },
    breakRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 12,
    },
    breakLabel: {
        fontSize: 14,
        color: "#374151",
    },
    breakValue: {
        fontSize: 14,
        color: "#111827",
        fontWeight: "500",
    },
    divider: {
        height: 1,
        backgroundColor: "#e5e7eb",
        marginVertical: 12,
    },
    bold: {
        fontWeight: "700",
    },
    gstNote: {
        fontSize: 11,
        color: "#6B7280",
        marginTop: 8,
        fontStyle: "italic",
    },
    buyButton: {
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
    disabledButton: {
        backgroundColor: "#A5D6A7",
        opacity: 0.7,
    },
    buyText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "700",
    },
});