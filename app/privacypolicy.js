import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import RenderHtml from 'react-native-render-html';
import { getTermsConditions } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import BottomNavigator from "../components/BottomNavigator";
import { useToast } from "../components/contexts/ToastContext";

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const CONTENT_WIDTH = width - (HORIZONTAL_PADDING * 2);
// ✅ Dynamic values
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();
const PrivacyPolicyScreen = () => {
  const router = useRouter();
  const { showToast } = useToast();
  const [privacyData, setPrivacyData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchPrivacyPolicy = async () => {
    try {
      setLoading(true);
      const response = await getTermsConditions();
      
      if (response && response.status === true) {
        setPrivacyData(response.data);
      } else {
        showToast(response?.message || "Failed to load privacy policy", "error");
      }
    } catch (error) {
      console.error("Fetch Privacy Policy Error:", error);
      showToast(error.message || "Error loading privacy policy", "error");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchPrivacyPolicy();
    }, [])
  );

  const handleGoBack = () => {
    router.back();
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          {/* Header - Updated with left alignment */}
          <View style={styles.fixedHeader}>
            <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#111" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Privacy Policy</Text>
            {/* Placeholder removed */}
          </View>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#18B58A" />
            <Text style={styles.loadingText}>Loading privacy policy...</Text>
          </View>
          <BottomNavigator />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header - Updated with left alignment */}
        <View style={styles.fixedHeader}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Privacy Policy</Text>
          {/* Placeholder removed */}
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.contentCard}>
            {privacyData?.privacy_policy ? (
              <RenderHtml
                contentWidth={CONTENT_WIDTH - 40}
                source={{ html: privacyData.privacy_policy }}
                tagsStyles={{
                  body: {
                    color: '#333',
                    fontSize: 15,
                    lineHeight: 24,
                  },
                  p: {
                    fontSize: 15,
                    lineHeight: 24,
                    color: '#333',
                    marginBottom: 16,
                    marginTop: 0,
                  },
                  strong: {
                    fontWeight: '700',
                    color: '#111',
                  },
                  ul: {
                    marginBottom: 16,
                    paddingLeft: 20,
                    listStyleType: 'disc',
                  },
                  ol: {
                    marginBottom: 16,
                    paddingLeft: 20,
                    listStyleType: 'decimal',
                  },
                  li: {
                    fontSize: 15,
                    lineHeight: 24,
                    color: '#333',
                    marginBottom: 8,
                    paddingLeft: 5,
                    listStyleType: 'inherit',
                  },
                  h1: {
                    fontSize: 24,
                    fontWeight: '700',
                    color: '#111',
                    marginBottom: 16,
                    marginTop: 8,
                  },
                  h2: {
                    fontSize: 20,
                    fontWeight: '600',
                    color: '#111',
                    marginBottom: 12,
                    marginTop: 16,
                  },
                  h3: {
                    fontSize: 18,
                    fontWeight: '600',
                    color: '#111',
                    marginBottom: 10,
                    marginTop: 14,
                  },
                }}
                listsStyles={{
                  ul: {
                    marginBottom: 16,
                    paddingLeft: 20,
                  },
                  ol: {
                    marginBottom: 16,
                    paddingLeft: 20,
                  },
                  li: {
                    marginBottom: 8,
                  }
                }}
                baseStyle={{
                  fontSize: 15,
                  color: '#333',
                  lineHeight: 24,
                }}
                renderersProps={{
                  ul: {
                    markerBoxStyle: {
                      width: 20,
                      marginRight: 5,
                    },
                    markerTextStyle: {
                      color: '#16A34A',
                      fontSize: 16,
                      fontWeight: 'bold',
                    },
                  },
                  ol: {
                    markerBoxStyle: {
                      width: 20,
                      marginRight: 5,
                    },
                    markerTextStyle: {
                      color: '#16A34A',
                      fontSize: 14,
                      fontWeight: '600',
                    },
                  },
                  li: {
                    markerBoxStyle: {
                      width: 20,
                      marginRight: 5,
                    },
                  }
                }}
                enableExperimentalMarginCollapsing={true}
                enableCSSInlineProcessing={true}
                defaultTextProps={{
                  selectable: true
                }}
              />
            ) : (
              <Text style={styles.noDataText}>No privacy policy available</Text>
            )}
          </View>
        </ScrollView>

        <BottomNavigator />
      </View>
    </SafeAreaView>
  );
};

export default PrivacyPolicyScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFF",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: HORIZONTAL_PADDING,
 paddingTop: STATUSBAR_HEIGHT + 8,  // ✅ Dynamic
  height: HEADER_HEIGHT,      height: 100,
    borderBottomColor: "#F0F0F0",
    gap: 12, 
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F5F5F5",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
  paddingTop: SCROLL_TOP_PADDING,    // ✅ Dynamic
    paddingBottom: 30,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
  contentCard: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#EEE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  noDataText: {
    fontSize: 15,
    color: '#999',
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
  },
});