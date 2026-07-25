import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from 'expo-file-system/legacy';
import { useRouter } from "expo-router";
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { getMyTestReports } from "../apis/api";
import BottomNavigator from "../components/BottomNavigator";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 30;

const TestsReportsScreen = () => {
  const router = useRouter();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchTestReports();
  }, []);

  const fetchTestReports = async () => {
    try {
      setLoading(true);
      const response = await getMyTestReports();
      if (response.status && response.data) {
        setReports(response.data);
      } else {
        setError(response.message || "Failed to fetch reports");
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
      Alert.alert("Error", err.message || "Failed to load test reports");
    } finally {
      setLoading(false);
    }
  };

  const handleViewReport = async (reportLink, reportId, reportTitle) => {
    if (!reportLink) return;

    try {
      setDownloadingId(reportId);

      const cleanUrl = reportLink.replace(/([^:]\/)\/+/g, "$1");


      const fileName = `${reportTitle.replace(/\s+/g, "_")}.pdf`;
      const fileUri = FileSystem.documentDirectory + fileName;

      const downloadRes = await FileSystem.downloadAsync(
        cleanUrl,
        fileUri
      );

      if (downloadRes.status !== 200) {
        throw new Error("Download failed");
      }

      if (Platform.OS === "android") {
        await Sharing.shareAsync(fileUri, {
          mimeType: "application/pdf",
          dialogTitle: "Open Report",
        });
      } else {
        await Sharing.shareAsync(fileUri, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
      }

      setReports(prev =>
        prev.map(r =>
          r.id === reportId ? { ...r, is_downloaded: true } : r
        )
      );

    } catch (error) {
      console.error("PDF error:", error);
      Alert.alert("Error", "Unable to download report");
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return styles.badgeCompleted;
      case 'report_ready':
        return styles.badgeReady;
      case 'processing':
        return styles.badgeProcessing;
      default:
        return styles.badgeScheduled;
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'COMPLETED';
      case 'report_ready':
        return 'REPORT READY';
      case 'processing':
        return 'PROCESSING';
      default:
        return status?.toUpperCase() || 'SCHEDULED';
    }
  };

  const ReportCard = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={[styles.badge, getStatusStyle(item.status)]}>
          {getStatusText(item.status)}
        </Text>
      </View>

      <Text style={styles.subText}>{item.description}</Text>
      <Text style={styles.labName}>{item.lab_name}</Text>

      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Ionicons name="flask-outline" size={14} color="#555" />
          <Text style={styles.rowText}>{item.test_type || "Test"}</Text>
        </View>
        <View style={styles.rowItem}>
          <Ionicons name="calendar-outline" size={14} color="#555" />
          <Text style={styles.rowText}>{formatDate(item.date)}</Text>
        </View>
      </View>

      {item.file_size && (
        <View style={styles.fileInfo}>
          <Ionicons name="document-text-outline" size={14} color="#777" />
          <Text style={styles.fileSize}>{item.file_size}</Text>
          {item.is_downloaded && (
            <View style={styles.downloadedBadge}>
              <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
              <Text style={styles.downloadedText}>Downloaded</Text>
            </View>
          )}
        </View>
      )}

      {item.report_link ? (
        <TouchableOpacity
          style={[styles.primaryBtn, downloadingId === item.id && styles.disabledBtn]}
          onPress={() => handleViewReport(item.report_link, item.id, item.title)}
          disabled={downloadingId === item.id}
        >
          {downloadingId === item.id ? (
            <ActivityIndicator size="small" color="#0f9d58" />
          ) : (
            <>
              <Ionicons name="document-text-outline" size={18} color="#0f9d58" />
              <Text style={styles.primaryText}>View Report</Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.primaryBtn, styles.disabledBtn]}
          disabled={true}
        >
          <Ionicons name="lock-closed-outline" size={18} color="#999" />
          <Text style={[styles.primaryText, styles.disabledText]}>Report Not Available</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.fixedHeader}>
            {/* <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111" />
            </TouchableOpacity> */}
            <Text style={styles.headerTitle}>Tests & Reports</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0f9d58" />
          </View>
          <BottomNavigator />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <View style={styles.fixedHeader}>
            {/* <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#111" />
            </TouchableOpacity> */}
            <Text style={styles.headerTitle}>Tests & Reports</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={50} color="#EF4444" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchTestReports}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
          <BottomNavigator />
        </View>
      </SafeAreaView>
    );
  }


  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.fixedHeader}>
          {/* <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#111" />
          </TouchableOpacity> */}
          <Text style={styles.headerTitle}>Tests & Reports</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {reports.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={60} color="#CCC" />
              <Text style={styles.emptyText}>No test reports found</Text>
            </View>
          ) : (
            reports.map((report) => (
              <ReportCard key={report.id} item={report} />
            ))
          )}

        </ScrollView>
        <BottomNavigator />
      </View>
    </SafeAreaView>
  );
};

export default TestsReportsScreen;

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
fixedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    backgroundColor: "#FFF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 8, 
    height: STATUSBAR_HEIGHT + 50, 
    borderBottomWidth: 1, 
    borderBottomColor: '#F0F0F0', 
},
 headerTitle: {
  fontSize: 26,
  fontWeight: "700",
  color: "#222",
  textAlign: "center",
  alignSelf: "center",
  width: "100%",
},
 scrollContent: {
    flexGrow: 1,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingTop: STATUSBAR_HEIGHT + 58, 
    paddingBottom: 30,
},
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#EF4444',
    marginTop: 10,
    marginBottom: 20,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: '#0f9d58',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#777',
    marginTop: 10,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#EEE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    flex: 1,
    marginRight: 8,
    color: "#111",
  },
  subText: {
    fontSize: 14,
    color: "#555",
    marginBottom: 4,
    marginBottom: 10

  },
  labName: {
    fontSize: 13,
    color: "#777",
    marginBottom: 8,
    fontStyle: "italic",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    marginBottom: 8,
  },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  rowText: {
    fontSize: 13,
    color: "#555",
  },
  fileInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
  },
  fileSize: {
    fontSize: 12,
    color: "#777",
  },
  downloadedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  downloadedText: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '600',
  },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: "#E6F6F0",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1FAE5",
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  primaryText: {
    color: "#0f9d58",
    fontSize: 14,
    fontWeight: "600",
  },
  disabledBtn: {
    backgroundColor: "#F5F5F5",
    borderColor: "#E0E0E0",
    opacity: 0.6,
  },
  disabledText: {
    color: "#999",
  },
  badge: {
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  badgeScheduled: {
    color: "#2563EB",
    backgroundColor: "#DBEAFE",
  },
  badgeReady: {
    color: "#F97316",
    backgroundColor: "#FFEDD5",
  },
  badgeCompleted: {
    color: "#16A34A",
    backgroundColor: "#DCFCE7",
  },
  badgeProcessing: {
    color: "#9333EA",
    backgroundColor: "#F3E8FF",
  },
});