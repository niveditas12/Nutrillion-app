import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import RazorpayCheckout from "react-native-razorpay";
import {
  createPurchaseOrder,
  getMyPurchasesWithPrograms,
  verifyPurchasePayment
} from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import ProgramPopup from "../components/programPopup";

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight(); 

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
    return 60; // iPhone: 60px gap
  } else {
    return STATUSBAR_HEIGHT + 70; // Android: ~100px
  }
};

const Purchases = () => {
  const router = useRouter();
  const navigation = useNavigation(); 
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState(null);
  const [purchaseData, setPurchaseData] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [selectedVariants, setSelectedVariants] = useState({});
  
  // Popup states
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState(null);

  useEffect(() => {
    fetchPurchases();
  }, []);

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getMyPurchasesWithPrograms();
      
      if (response.status) {
        setPurchaseData(response);
        setPrograms(response.data || []);
        setCurrentPlan(response.current_plan?.[0] || null);

        const initialVariants = {};
        (response.data || []).forEach((program) => {
          if (program.ProgramVariants && program.ProgramVariants.length > 0) {
            initialVariants[program.id] = program.ProgramVariants[0];
          }
        });
        setSelectedVariants(initialVariants);
      } else {
        setError(response.message || "Failed to fetch purchases");
      }
    } catch (err) {
      console.error(" Error fetching purchases:", err);
      setError(err.message || "Failed to fetch purchases");
      
      if (err.response?.status === 401) {
        Alert.alert("Session Expired", "Please login again.", [
          {
            text: "OK",
            onPress: () => {
              AsyncStorage.removeItem("authToken");
              router.replace("/login");
            },
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPurchases();
    setRefreshing(false);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(parseFloat(price));
  };

  const getPriceWithGST = (price, gstPercentage) => {
    const basePrice = parseFloat(price);
    if (!gstPercentage || gstPercentage === 0) return basePrice;
    const gstAmount = (basePrice * parseFloat(gstPercentage)) / 100;
    return basePrice + gstAmount;
  };

  const getPlanFeatures = (program) => {
    if (program.ProgramFeatures && program.ProgramFeatures.length > 0) {
      return program.ProgramFeatures.map((f) => f.feature_text);
    }
    return [
      "Personalized meal plans",
      "Expert guidance",
      "Progress tracking",
      "Dedicated support",
    ];
  };

  const hasActivePlan = (program) => {
    return program.user_plan?.has_active_plan || false;
  };

  const isCurrentPlan = (program) => {
    return currentPlan && currentPlan.program_id === program.id;
  };

  const getPlanStatus = (program) => {
    if (isCurrentPlan(program)) {
      return {
        isActive: true,
        label: "Active",
        btnText: "Active Plan",
        btnDisabled: true,
      };
    }
    if (hasActivePlan(program)) {
      return {
        isActive: false,
        label: "Purchased",
        btnText: "Active Plan",
        btnDisabled: true,
      };
    }
    return {
      isActive: false,
      label: "Available",
      btnText: "Purchase Now",
      btnDisabled: false,
    };
  };

  const handleVariantChange = (programId, variant) => {
    setSelectedVariants((prev) => ({
      ...prev,
      [programId]: variant,
    }));
  };

  const handlePurchaseClick = (program, variant) => {
    if (!variant) {
      Alert.alert("Error", "Please select a plan duration");
      return;
    }
    setSelectedProgram(program);
    setSelectedVariant(variant);
    setPopupVisible(true);
  };

  const handlePayment = async () => {
    if (!selectedProgram || !selectedVariant) {
      Alert.alert("Error", "Please select a program and variant");
      return;
    }

    setProcessingPayment(true);
    setPopupVisible(false);

    try {
      const orderData = {
        program_id: parseInt(selectedProgram.id),
        variant_id: parseInt(selectedVariant.id),
        payment_method: "razorpay",
        auto_renew: false,
      };

      const response = await createPurchaseOrder(orderData);
      if (response?.status === true) {

        const purchaseId = response.data.purchase_id || response.data.id;
        const razorpayOrderId = response.data.order_id || response.data.razorpay_order_id;
        const amount = response.data.amount || getPriceWithGST(
          selectedVariant.price,
          selectedVariant.gst_percentage
        ) * 100;

        const options = {
          key: "rzp_live_mXbMcDGpxyATqU",
          amount: Math.round(Number(amount)),
          currency: "INR",
          name: "Nutrillion",
          description: `${selectedProgram.name} - ${selectedVariant.duration}`,
          order_id: razorpayOrderId,
          prefill: {
            name: "Customer",
            email: "",
            contact: "",
          },
          theme: {
            color: "#0f9d58",
          },
          handler: async (paymentResponse) => {
            try {
              const verifyResponse = await verifyPurchasePayment({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                purchase_id: Number(purchaseId),
              });
              if (verifyResponse?.status === true) {
                Alert.alert(
                  "Success",
                  "Payment Successful 🎉",
                  [
                    {
                      text: "OK",
                      onPress: () => fetchPurchases()
                    }
                  ]
                );
              } else {
                Alert.alert(
                  "Error",
                  verifyResponse?.message || "Payment verification failed"
                );
              }
            } catch (err) {
              Alert.alert(
                "Error",
                "Verification failed"
              );
            }
            setProcessingPayment(false);
          },
          modal: {
            ondismiss: () => {
              setProcessingPayment(false);
              Alert.alert(
                "Cancelled",
                "Payment cancelled"
              );
            }
          }
        };
        RazorpayCheckout.open(options)
          .then((data) => {})
          .catch((error) => {
            setProcessingPayment(false);
            if (error.code === 0) {
              Alert.alert(
                "Cancelled",
                "Payment cancelled"
              );
            } else {
              Alert.alert(
                "Payment Failed",
                error.description || "Something went wrong"
              );
            }
          });
      } else {
        Alert.alert(
          "Error",
          response?.message || "Order creation failed"
        );
        setProcessingPayment(false);
      }
    } catch (error) {
      setProcessingPayment(false);
      Alert.alert(
        "Error",
        error.message
      );
    }
  };

 const handleGoBack = () => {
    try {
      // ✅ Check if navigation can go back
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        // Fallback to home
        router.replace('/home');
      }
    } catch (error) {
      // Fallback if anything fails
      router.replace('/home');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#58b96b" />
          <Text style={styles.loadingText}>Loading purchases...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}> {error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchPurchases}>
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header - Fixed with NO absolute positioning */}
          <View style={styles.fixedHeader}>
            <TouchableOpacity 
              style={styles.backBtn} 
              onPress={handleGoBack}
              activeOpacity={0.7}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="chevron-back" size={20} color="#111" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Purchases & Plans</Text>
            <View style={{ width: 34 }} />
          </View>

          {/* ScrollView - with style and proper padding */}
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
          >
            <Text style={styles.sectionTitle}>Active Subscription</Text>
            {currentPlan ? (
              <View style={styles.activeCard}>
                <View style={styles.rowBetween}>
                  <View style={styles.planHeader}>
                    <Text style={styles.planTitle}>
                      {currentPlan.program_name}
                    </Text>
                    <View style={styles.activeBadge}>
                      <Text style={styles.activeText}>
                        {currentPlan.status?.toUpperCase() || "ACTIVE"}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.planDuration}>
                  {currentPlan.variant_duration}
                </Text>

                <Text style={styles.price}>
                  {formatPrice(currentPlan.variant_price)}
                  <Text style={styles.month}>
                    /{currentPlan.variant_duration?.split(" ")[0] || "mo"}
                  </Text>
                </Text>

                <Text style={styles.renewText}>
                  Started:{" "}
                  {currentPlan.start_date
                    ? new Date(currentPlan.start_date).toLocaleDateString(
                        "en-US",
                        { month: "short", year: "numeric" }
                      )
                    : "N/A"}
                </Text>

                <Text style={styles.featuresTitle}>Plan Includes:</Text>

                {currentPlan.variant_details?.ProgramFeatures?.length > 0 ? (
                  currentPlan.variant_details.ProgramFeatures.map(
                    (feature, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons
                          name="checkmark-circle"
                          size={16}
                          color="#59B96A"
                        />
                        <Text style={styles.bulletText}>
                          {feature.feature_text}
                        </Text>
                      </View>
                    )
                  )
                ) : (
                  <View style={styles.bulletRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={16}
                      color="#59B96A"
                    />
                    <Text style={styles.bulletText}>
                      Personalized nutrition plan
                    </Text>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No active subscription found.</Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>Available Plans</Text>

            {programs.map((program) => {
              const status = getPlanStatus(program);
              const features = getPlanFeatures(program);
              const variants = program.ProgramVariants || [];
              const selectedVariant = selectedVariants[program.id] || variants[0];
              const hasActive = status.isActive || hasActivePlan(program);

              return (
                <View
                  key={program.id}
                  style={[
                    styles.planCard,
                    status.isActive && styles.activePlanCard,
                  ]}
                >
                  {status.isActive && (
                    <View style={styles.currentPlanBadge}>
                      <Text style={styles.currentPlanBadgeText}>Current Plan</Text>
                    </View>
                  )}

                  <Text style={styles.planName}>{program.name}</Text>

                  <Text style={styles.planDescription} numberOfLines={2}>
                    {program.description || "Premium nutrition program"}
                  </Text>

                  {variants.length > 0 && !hasActive && (
                    <View style={styles.variantContainer}>
                      {variants.map((variant) => (
                        <TouchableOpacity
                          key={variant.id}
                          style={[
                            styles.variantBtn,
                            selectedVariant?.id === variant.id &&
                              styles.variantBtnActive,
                          ]}
                          onPress={() => handleVariantChange(program.id, variant)}
                        >
                          <Text
                            style={[
                              styles.variantBtnText,
                              selectedVariant?.id === variant.id &&
                                styles.variantBtnTextActive,
                            ]}
                          >
                            {variant.duration}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {selectedVariant && !hasActive && (
                    <View style={styles.priceRow}>
                      <Text style={styles.planPrice}>
                        {formatPrice(
                          getPriceWithGST(
                            selectedVariant.price,
                            selectedVariant.gst_percentage
                          )
                        )}
                      </Text>
                      <Text style={styles.priceDuration}>
                        /{selectedVariant.duration?.split(" ")[0] || "mo"}
                      </Text>
                    </View>
                  )}

                  {hasActive && (
                    <View style={styles.priceRow}>
                      <Text style={styles.planPrice}>
                        {formatPrice(
                          status.isActive
                            ? currentPlan?.variant_price
                            : program.user_plan?.price || variants[0]?.price
                        )}
                      </Text>
                      <Text style={styles.priceDuration}>
                        /{status.isActive
                          ? currentPlan?.variant_duration?.split(" ")[0] || "mo"
                          : program.user_plan?.duration?.split(" ")[0] ||
                            variants[0]?.duration?.split(" ")[0] ||
                            "mo"}
                      </Text>
                    </View>
                  )}

                  <View style={styles.featuresContainer}>
                    {features.slice(0, 3).map((item, i) => (
                      <View key={i} style={styles.bulletRow}>
                        <Ionicons
                          name="checkmark-circle"
                          size={14}
                          color="#58b96b"
                        />
                        <Text style={styles.bulletTextSmall}>
                          {item.length > 50 ? item.substring(0, 50) + "..." : item}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.purchaseBtn,
                      status.btnDisabled && styles.purchaseBtnDisabled,
                    ]}
                    onPress={() => {
                      if (!status.btnDisabled) {
                        handlePurchaseClick(program, selectedVariant);
                      }
                    }}
                    disabled={status.btnDisabled || processingPayment}
                  >
                    <Text
                      style={[
                        styles.purchaseBtnText,
                        status.btnDisabled && styles.purchaseBtnTextDisabled,
                      ]}
                    >
                      {processingPayment ? "Processing..." : status.btnText}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })}

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </View>
      </SafeAreaView>

      {processingPayment && (
        <View style={styles.processingOverlay}>
          <View style={styles.processingBox}>
            <ActivityIndicator size="large" color="#58b96b" />
            <Text style={styles.processingText}>Processing payment...</Text>
          </View>
        </View>
      )}

      <ProgramPopup
        visible={popupVisible}
        onClose={() => {
          setPopupVisible(false);
          setSelectedProgram(null);
          setSelectedVariant(null);
        }}
        program={selectedProgram}
        variant={selectedVariant}
        formatPrice={formatPrice}
        getPriceWithGST={getPriceWithGST}
        onPurchase={handlePayment}
        loading={processingPayment}
      />
    </>
  );
};


const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },
 container: {
    flex: 1,
    backgroundColor: "#F7F7F7",
    position: 'relative', 
},
  fixedHeader: {
    position: 'absolute', 
    top: 0, 
    left: 0, 
    right: 0, 
    zIndex: 10, 
    paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
    height: HEADER_HEIGHT,   
    paddingHorizontal: HORIZONTAL_PADDING,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F7F7F7",
    borderBottomColor: '#F0F0F0',
  },
  scrollContent: {
    paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 30,
  },
  
  backBtn: {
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
  
  headerTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
  },
  
  scrollView: {
    flex: 1,
    backgroundColor: "#F7F7F7",
  },
  
 scrollContent: {
  paddingTop: SCROLL_TOP_PADDING,    // ✅ Dynamic
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 30,
},
  
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
},
errorContainer: {
    flex: 1, 
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
},
  loadingText: {
    marginTop: 12,
    color: "#98a19b",
    fontSize: 14,
  },
 
  errorText: {
    color: "#EF4444",
    fontSize: 16,
    marginBottom: 16,
    textAlign: "center",
  },
  retryBtn: {
    backgroundColor: "#58b96b",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
    marginTop: 16,
  },
  activeCard: {
    borderWidth: 1,
    borderColor: "#59B96A",
    borderRadius: 12,
    padding: 16,
    backgroundColor: "#fff",
    marginBottom: 18,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  planHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  planTitle: {
    fontSize: 16,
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
  planDuration: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  price: {
    fontSize: 20,
    fontWeight: "700",
    color: "#59B96A",
    marginVertical: 4,
  },
  month: {
    fontSize: 12,
    color: "#999",
    fontWeight: "400",
  },
  renewText: {
    fontSize: 11,
    color: "#999",
    marginBottom: 8,
  },
  featuresTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#333",
    marginTop: 8,
    marginBottom: 6,
  },
  emptyCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E8ECE8",
    marginBottom: 18,
  },
  emptyText: {
    color: "#98a19b",
    textAlign: "center",
    fontSize: 14,
  },
  planCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E8ECE8",
    marginBottom: 12,
    position: "relative",
  },
  activePlanCard: {
    borderColor: "#58b96b",
  },
  currentPlanBadge: {
    position: "absolute",
    top: -10,
    alignSelf: "center",
    backgroundColor: "#58b96b",
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderRadius: 12,
  },
  currentPlanBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "600",
  },
  planName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#24312d",
    marginBottom: 4,
  },
  planDescription: {
    fontSize: 12,
    color: "#98a19b",
    marginBottom: 12,
    lineHeight: 18,
  },
  variantContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  variantBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  variantBtnActive: {
    backgroundColor: "#F59E0B",
    borderColor: "#F59E0B",
  },
  variantBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#666",
  },
  variantBtnTextActive: {
    color: "#fff",
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 12,
  },
  planPrice: {
    fontSize: 20,
    fontWeight: "700",
    color: "#F59E0B",
  },
  priceDuration: {
    fontSize: 14,
    color: "#98a19b",
    marginLeft: 4,
  },
  featuresContainer: {
    marginBottom: 12,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  bulletText: {
    marginLeft: 6,
    fontSize: 13,
    color: "#444",
  },
  bulletTextSmall: {
    marginLeft: 6,
    fontSize: 12,
    color: "#444",
  },
  purchaseBtn: {
    backgroundColor: "#58b96b",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  purchaseBtnDisabled: {
    backgroundColor: "#f4faf5",
    borderWidth: 1,
    borderColor: "#dfe5df",
  },
  purchaseBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  purchaseBtnTextDisabled: {
    color: "#7f8882",
  },
  bottomSpacer: {
    height: 20,
  },
  processingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  processingBox: {
    backgroundColor: "#fff",
    padding: 30,
    borderRadius: 12,
    alignItems: "center",
  },
  processingText: {
    marginTop: 12,
    color: "#333",
    fontSize: 14,
  },
});

export default Purchases;