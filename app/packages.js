import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { getProgram } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import BottomNavigator from "../components/BottomNavigator";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();     
const HealthPackagesScreen = () => {
  const router = useRouter();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [baseUrl, setBaseUrl] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState(null);

  useEffect(() => {
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const response = await getProgram();
      if (response.status && response.data) {
        setPrograms(response.data);
        setBaseUrl(response.base_url || "");
      }
      setError(null);
    } catch (err) {
      setError("Failed to load programs");
      console.error("Error fetching programs:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price).toLocaleString('en-IN')}`;
  };

  const calculateMonthlyPrice = (price, duration) => {
    const months = parseInt(duration.split(' ')[0]) || 1;
    const monthlyPrice = parseFloat(price);
    return formatPrice(monthlyPrice.toFixed(2));
  };

  const PackageCard = ({ program }) => {
    const [selectedVariant, setSelectedVariant] = useState(
      program.ProgramVariants && program.ProgramVariants.length > 0
        ? program.ProgramVariants[0]
        : null
    );
    const [showDropdown, setShowDropdown] = useState(false);

    if (!selectedVariant) return null;

    const hasMultipleVariants = program.ProgramVariants?.length > 1;

    const selectVariant = (variant) => {
      setSelectedVariant(variant);
      setShowDropdown(false);
    };

    const toggleDropdown = () => {
      if (hasMultipleVariants) {
        setShowDropdown(!showDropdown);
        if (!showDropdown) {
          setOpenDropdownId(program.id);
        } else {
          setOpenDropdownId(null);
        }
      }
    };

    const monthlyPrice = calculateMonthlyPrice(selectedVariant.price, selectedVariant.duration);
    const totalPrice = formatPrice(selectedVariant.price);
    const tags = [];
    if (program.type === "subscription") tags.push("Monthly subscription");
    if (program.requires_signature) tags.push("Requires signature");
    if (program.ProgramFeatures?.length > 0) {
      program.ProgramFeatures.slice(0, 2).forEach(feature => {
        if (feature.name) tags.push(feature.name);
      });
    }

    if (tags.length === 0) {
      tags.push("Personalized plan");
      tags.push("Expert guidance");
    }

    const handleViewDetails = () => {
      setShowDropdown(false);

      router.push({
        pathname: "/packagedetails",
        params: {
          programId: program.id.toString(),
          programName: program.name,
          programType: program.type,
          programDescription: program.description,
          requiresSignature: program.requires_signature ? 'true' : 'false',
          isActive: program.is_active ? 'true' : 'false',
          displayOrder: program.display_order?.toString() || '0',

          variantId: selectedVariant.id.toString(),
          variantDuration: selectedVariant.duration,
          variantPrice: selectedVariant.price,
          variantGstIncluded: selectedVariant.gst_included ? 'true' : 'false',
          variantGstPercentage: selectedVariant.gst_percentage,

          baseUrl: baseUrl,

          programFeatures: program.ProgramFeatures ? JSON.stringify(program.ProgramFeatures) : '[]',

          allVariants: JSON.stringify(program.ProgramVariants)
        }
      });
    };

    return (
      <View style={styles.planCard}>
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.planTitle}>{program.name}</Text>
            {program.type && (
              <View style={styles.typeBadge}>
                <Text style={styles.typeBadgeText}>
                  {program.type.charAt(0).toUpperCase() + program.type.slice(1)}
                </Text>
              </View>
            )}
          </View>

          <View style={styles.priceWrap}>
            <Text style={styles.price}>{monthlyPrice}</Text>
            {/* <Text style={styles.perMonth}>/ month</Text> */}
          </View>
        </View>

        <Text style={styles.planDesc}>{program.description}</Text>
        <View style={styles.chipRow}>
          {tags.map((tag, index) => (
            <View key={index} style={styles.chip}>
              <Text style={styles.chipText}>{tag}</Text>
            </View>
          ))}
        </View>

        <View style={styles.durationRow}>
          <Text style={styles.durationLabel}>Subscription duration</Text>
          <Pressable
            style={styles.dropdown}
            onPress={toggleDropdown}
          >
            <View style={styles.dropdownContent}>
              <Text style={styles.dropdownText}>
                {selectedVariant.duration} - {formatPrice(selectedVariant.price)}
              </Text>
              {hasMultipleVariants && (
                <Ionicons
                  name={showDropdown ? "chevron-up" : "chevron-down"}
                  size={16}
                  color="#333"
                />
              )}
            </View>
          </Pressable>
          {hasMultipleVariants && showDropdown && (
            <View style={styles.dropdownOptionsContainer}>
              <View style={styles.dropdownOptions}>
                {program.ProgramVariants.map((variant, index) => (
                  <TouchableOpacity
                    key={variant.id}
                    style={[
                      styles.dropdownOption,
                      selectedVariant.id === variant.id && styles.dropdownOptionSelected,
                      index === program.ProgramVariants.length - 1 && styles.dropdownOptionLast
                    ]}
                    onPress={() => selectVariant(variant)}
                  >
                    <Text style={[
                      styles.dropdownOptionText,
                      selectedVariant.id === variant.id && styles.dropdownOptionTextSelected
                    ]}>
                      {variant.duration} - {formatPrice(variant.price)}
                    </Text>
                    {selectedVariant.id === variant.id && (
                      <Ionicons name="checkmark" size={16} color="#0f9d58" />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
        <View style={styles.footerRow}>
          <View>
            <Text style={styles.totalText}>Total: {totalPrice}</Text>
            {selectedVariant.gst_included ? (
              <Text style={styles.gstText}>GST included</Text>
            ) : (
              <Text style={styles.gstText}>GST @ {selectedVariant.gst_percentage}% extra</Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.outlineBtn}
            onPress={handleViewDetails}
          >
            <Text style={styles.outlineBtnText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#0f9d58" />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchPrograms}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.fixedHeader}>
          <View>
            <Text style={styles.hello}>Health Packages</Text>
            <Text style={styles.subText}>
              Choose the right plan for you
            </Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}

        >
          {programs.map((program) => (
            <PackageCard key={program.id} program={program} />
          ))}

        </ScrollView>

        <BottomNavigator />
      </View>
    </SafeAreaView>
  );
};

export default HealthPackagesScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
    paddingVertical: height * 0.030
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
  },

  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
     paddingTop: STATUSBAR_HEIGHT + 8,  // ✅ Dynamic
  height: HEADER_HEIGHT,   
  },
  hello: {
    fontSize: 26,
    fontWeight: "700",
    color: "#111",
  },
  subText: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
    marginBottom: 10
  },

  scrollContent: {
    paddingHorizontal: HORIZONTAL_PADDING,
  paddingTop: SCROLL_TOP_PADDING,    // ✅ Dynamic
    paddingBottom: 30,
  },


  planCard: {
    backgroundColor: "#F9FAFB",
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  planTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111",
    marginBottom: 4,
  },
  typeBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
  },
  typeBadgeText: {
    fontSize: 10,
    color: "#0f9d58",
    fontWeight: "600",
  },
  priceWrap: {
    alignItems: "flex-end",
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f9d58",
  },
  perMonth: {
    fontSize: 11,
    color: "#666",
  },
  planDesc: {
    fontSize: 13,
    color: "#666",
    marginTop: 6,
    lineHeight: 18,
  },

  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  chip: {
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
  },
  chipText: {
    fontSize: 12,
    color: "#0f9d58",
    fontWeight: "600",
  },


  durationRow: {
    marginTop: 14,
    position: "relative",
    zIndex: 1000,
  },
  durationLabel: {
    fontSize: 12,
    color: "#777",
    marginBottom: 6,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    backgroundColor: "#FFF",
    overflow: "hidden",

  },
  dropdownActive: {
    borderColor: "#0f9d58",
    borderWidth: 1,
  },
  dropdownContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dropdownText: {
    fontSize: 13,
    color: "#111",
    fontWeight: "600",
  },
  dropdownOptionsContainer: {
    position: "absolute",
    top: 70,
    left: 0,
    right: 0,
    zIndex: 1001,
  },
  dropdownOptions: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#0f9d58",
    borderRadius: 10,
    marginTop: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    overflow: "hidden",
    maxHeight: 200,
  },
  dropdownOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  dropdownOptionLast: {
    borderBottomWidth: 0,
  },
  dropdownOptionSelected: {
    backgroundColor: "#F0FDF4",
  },
  dropdownOptionText: {
    fontSize: 13,
    color: "#333",
  },
  dropdownOptionTextSelected: {
    color: "#0f9d58",
    fontWeight: "600",
  },


  footerRow: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalText: {
    fontSize: 13,
    color: "#111",
    fontWeight: "600",
  },
  gstText: {
    fontSize: 10,
    color: "#888",
    marginTop: 2,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: "#0f9d58",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  outlineBtnText: {
    color: "#0f9d58",
    fontSize: 13,
    fontWeight: "600",
  },
  errorText: {
    fontSize: 16,
    color: "#FF3B30",
    textAlign: "center",
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: "#0f9d58",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
});