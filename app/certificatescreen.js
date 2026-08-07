import { Feather, Ionicons } from "@expo/vector-icons";
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from "expo-router";
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Icon from 'react-native-vector-icons/Ionicons';
import { getCertificateList } from "../apis/api";

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;
const HORIZONTAL_PADDING = 20;

export default function CertificateScreen() {
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCertificate, setSelectedCertificate] = useState(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      setLoading(true);
      const response = await getCertificateList();      
      if (response && response.success && response.certificates?.length > 0) {
        setSelectedCertificate(response.certificates[0]);
        setError(null);
      } else {
        setError("No certificates found");
        setSelectedCertificate(null);
      }
    } catch (err) {
      console.error("Error fetching certificates:", err);
      setError(err.message || "Failed to fetch certificates");
      setSelectedCertificate(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.back();
  };

  const handleDownload = async () => {
    if (selectedCertificate?.certificate_link) {
      try {
        let downloadUrl = selectedCertificate.certificate_link;
                if (downloadUrl.includes('//admin')) {
          downloadUrl = downloadUrl.replace('//admin', '/admin');
        }
        
        const result = await WebBrowser.openBrowserAsync(downloadUrl, {
          toolbarColor: '#1a7952',
          enableBarCollapsing: false,
          showInRecents: true,
          showTitle: true,
          controls: {
            share: true,
            save: true,
            print: true
          }
        });
        
        if (result.type === 'cancel') {
        }
        
      } catch (error) {
        console.error("Error opening link:", error);
        Alert.alert(
          "Error", 
          "Failed to open certificate. Please try again."
        );
      }
    } else {
      Alert.alert("Info", "Certificate link not available");
    }
  };

  const handleDownloadPDF = async () => {
    if (selectedCertificate?.certificate_link) {
      try {
        let downloadUrl = selectedCertificate.certificate_link;
        
        if (downloadUrl.includes('//admin')) {
          downloadUrl = downloadUrl.replace('//admin', '/admin');
        }
        
        if (!downloadUrl.includes('?')) {
          downloadUrl = downloadUrl + '?format=pdf';
        } else {
          downloadUrl = downloadUrl + '&format=pdf';
        }
                
        const result = await WebBrowser.openBrowserAsync(downloadUrl, {
          toolbarColor: '#1a7952',
          enableBarCollapsing: false,
        });
        
      } catch (error) {
        console.error("Error:", error);
        Alert.alert("Error", "Failed to open certificate");
      }
    } else {
      Alert.alert("Info", "Certificate link not available");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1ea76b" />
          <Text style={styles.loadingText}>Loading certificate...</Text>
        </View>
      </View>
    );
  }

  if (error || !selectedCertificate) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={22} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Certificate</Text>
          <View style={{width: 34}} />
        </View>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text style={styles.errorText}>No Certificate Found</Text>
          <Text style={styles.errorSubText}>{error || "You haven't earned any certificates yet"}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchCertificates}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Fixed Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Certificate</Text>

        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleDownload} style={styles.actionButton}>
            <Feather name="download" size={18} color="#374151" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Congratulations Banner with Gradient */}
        <LinearGradient
          colors={['#174736', '#1a7952', '#1d9963', '#28b98f', '#2bbe9a']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.certificateHeader}>
            <Ionicons name="medal-outline" size={20} color="#fff" />
            <Text style={styles.certificateText}>CERTIFICATE OF COMPLETION</Text>
          </View>
          
          <View style={styles.congratsRow}>
            <Text style={styles.congrats}>Congratulations!</Text>
            <Icon name="trophy" size={22} color="#FFD700" style={styles.congratsIcon} />
          </View>

          <Text style={styles.bannerDesc}>
            You've earned your certificate. Share it with the world or download it for your records.
          </Text>
        </LinearGradient>

        {/* Certificate Card */}
        <View style={styles.card}>
          {/* Top Section with Gradient */}
          <LinearGradient
            colors={['#174736', '#1a7952', '#1d9963', '#28b98f']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.greenCard}
          >
            {/* Trophy Icon with Border Circle */}
            <View style={styles.trophyContainer}>
              <View style={styles.trophyCircle}>
                <Ionicons name="trophy-outline" size={30} color="#FBBF24" />
              </View>
            </View>

            <Text style={styles.brand}>Nutrillion</Text>
            <Text style={styles.small}>CERTIFICATE OF COMPLETION</Text>
            
            <View style={styles.dividerLine} />
            
            <Text style={styles.course}>
              {selectedCertificate.course_name}
            </Text>
          </LinearGradient>

          {/* Bottom Section - White */}
          <View style={styles.whiteCard}>
            <Text style={styles.certify}>THIS CERTIFIES THAT</Text>
            <Text style={styles.name}>{selectedCertificate.user_name}</Text>

            <View style={styles.divider} />

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.label}>ISSUE DATE</Text>
                <Text style={styles.value}>{formatDate(selectedCertificate.issue_date)}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.label}>EXPIRY</Text>
                <Text style={styles.value}>Lifetime</Text>
              </View>
            </View>

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.label}>VERIFICATION NO.</Text>
                <Text style={styles.value}>{selectedCertificate.verification_no}</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.label}>PROGRESS</Text>
                <Text style={styles.value}>{selectedCertificate.progress}/100%</Text>
              </View>
            </View>

            <View style={styles.certificateIdBox}>
              <Text style={styles.label}>CERTIFICATE ID</Text>
              <Text style={styles.value}>{selectedCertificate.certificate_id}</Text>
            </View>
          </View>
        </View>

        {/* Download Button */}
        <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
          <Feather name="download" size={18} color="#fff" />
          <Text style={styles.downloadText}>View & Download Certificate</Text>
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F8FA",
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
    paddingTop: STATUSBAR_HEIGHT + 8,
    paddingBottom: 12,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  backButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#f7faf8",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    flex: 1,
    textAlign: "center",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#F7FAF8",
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingTop: STATUSBAR_HEIGHT + 60,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 12,
  },
  errorSubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1ea76b',
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 16,
  },
  banner: {
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 4,
  },
  certificateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  certificateText: {
    color: "#D1FAE5",
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 1,
  },
  congratsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  congrats: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  congratsIcon: {
    marginLeft: 8,
  },
  bannerDesc: {
    color: "#D1FAE5",
    textAlign: "center",
    fontSize: 12,
    marginTop: 6,
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
  },
  greenCard: {
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 25,
    alignItems: "center",
  },
  trophyContainer: {
    marginBottom: 12,
  },
  trophyCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  brand: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  small: {
    color: "#D1FAE5",
    fontSize: 11,
    letterSpacing: 1.5,
    marginTop: 4,
    fontWeight: "600",
  },
  dividerLine: {
    width: 40,
    height: 2,
    backgroundColor: "rgba(255,255,255,0.3)",
    marginVertical: 12,
  },
  course: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
    textAlign: "center",
    lineHeight: 24,
  },
  whiteCard: {
    backgroundColor: "#fff",
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  certify: {
    textAlign: "center",
    fontSize: 10,
    color: "#9CA3AF",
    letterSpacing: 1.5,
    fontWeight: "600",
  },
  name: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    color: "#1F2937",
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 16,
  },
  infoGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  infoItem: {
    flex: 1,
  },
  label: {
    fontSize: 9,
    color: "#9CA3AF",
    fontWeight: "600",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  value: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1F2937",
    marginTop: 2,
  },
  certificateIdBox: {
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
    marginVertical: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  downloadBtn: {
    backgroundColor: "#16A34A",
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 20,
    shadowColor: "#16A34A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  downloadText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  bottomSpacer: {
    height: 30,
  },
});