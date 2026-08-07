import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Linking,
    Platform,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { getAppointments } from "../apis/api";
import { getHeaderHeight, getScrollTopPadding, getStatusBarHeight } from "../apis/statusBar";
import BottomNavigator from "../components/BottomNavigator";
import { useToast } from "../components/contexts/ToastContext";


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


const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;
const STATUSBAR_HEIGHT = getStatusBarHeight();      // iPhone: 44/54, Android: 30
const SCROLL_TOP_PADDING = getScrollTopPadding();   // iPhone: 102/112, Android: 88
const HEADER_HEIGHT = getHeaderHeight();   
const MyAppoinmentsScreen = () => {
    const router = useRouter();
    const { showToast } = useToast();
    const [activeTab, setActiveTab] = useState("Upcoming");
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [allAppointments, setAllAppointments] = useState([]);

    const [imageErrors, setImageErrors] = useState({});

    const fetchAllAppointments = async () => {
        try {
            setLoading(true);
            const response = await getAppointments(1, 100);

            if (response && response.status === true) {
                let allData = [...(response.data || [])];
                const totalPages = response.totalPages || 1;
                if (totalPages > 1) {
                    const promises = [];
                    for (let page = 2; page <= totalPages; page++) {
                        promises.push(getAppointments(page, 100));
                    }

                    const remainingResponses = await Promise.all(promises);
                    remainingResponses.forEach(res => {
                        if (res && res.status === true && res.data) {
                            allData = [...allData, ...res.data];
                        }
                    });
                }

                setAllAppointments(allData);
            } else {
                showToast(response?.message || "Failed to load appointments", "error");
                setAllAppointments([]);
            }
        } catch (error) {
            console.error("Fetch appointments error:", error);
            showToast(error.message || "Error loading appointments", "error");
            setAllAppointments([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchAllAppointments();
        }, [])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchAllAppointments();
    }, []);

    const handleAppointmentPress = (appointment) => {
        router.push({
            pathname: "/appoinmentdetails",
            params: {
                appointmentData: JSON.stringify(appointment)
            }
        });
    };
    const handleReschedule = (appointment, event) => {
        event.stopPropagation();
        showToast("Rescheduling is currently disabled", "error");
    };

    const handleStartCall = (appointment, event) => {
        event.stopPropagation();
        const mode = appointment.mode_consultation?.toLowerCase() || '';

        if (mode.includes('video')) {
            if (!appointment.video_link) {
                showToast("Video call link not available yet", "error");
                return;
            }
            Linking.openURL(appointment.video_link).catch(() => {
                showToast("Could not open video call link", "error");
            });
        } else if (mode.includes('voice') || mode.includes('audio')) {
            if (!appointment.phone_number) {
                showToast("Audio call number not available yet", "error");
                return;
            }
            Linking.openURL(`tel:${appointment.phone_number}`).catch(() => {
                showToast("Could not open phone dialer", "error");
            });
        } else {
            showToast("Consultation type not supported", "error");
        }
    };

    const isCallEnabled = (appointment) => {
        const mode = appointment.mode_consultation?.toLowerCase() || '';

        if (mode.includes('video')) {
            return appointment.video_link && appointment.video_link.trim() !== '';
        } else if (mode.includes('voice') || mode.includes('audio')) {
            return appointment.phone_number && appointment.phone_number.trim() !== '';
        }
        return false;
    };

    const handleImageError = (appointmentId) => {
        setImageErrors(prev => ({ ...prev, [appointmentId]: true }));
    };
    const handleNeedSupport = (appointment, event) => {
        event.stopPropagation();
        router.push("/helpsupport");
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    };

    const formatName = (name) => {
        if (!name) return 'Patient';
        return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    };

    const getRandomColor = (name) => {
        const colors = [
            '#18B58A', '#3A7AFE', '#FF8C00', '#FF4444',
            '#9C27B0', '#E91E63', '#00BCD4', '#4CAF50',
            '#FF9800', '#795548', '#607D8B', '#9E9E9E'
        ];

        if (!name) return colors[0];

        const index = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;
        return colors[index];
    };

    const hasBackendImage = (appointment) => {
        return appointment.profile_img && appointment.profile_img !== "";
    };

    const getFilteredAppointments = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        switch (activeTab) {
            case "Upcoming":
                return allAppointments.filter(a => {
                    const isUpcomingStatus = a.status === 0 || a.status === 1;
                    if (a.appointment_date) {
                        const appointmentDate = new Date(a.appointment_date);
                        appointmentDate.setHours(0, 0, 0, 0);
                        const isTodayOrFuture = appointmentDate >= today;
                        return isUpcomingStatus && isTodayOrFuture;
                    }
                    return isUpcomingStatus;
                });

            case "Completed":
                return allAppointments.filter(a => {
                    const isCompletedStatus = a.status === 2;
                    if (a.appointment_date) {
                        const appointmentDate = new Date(a.appointment_date);
                        appointmentDate.setHours(0, 0, 0, 0);
                        const isPast = appointmentDate < today;
                        return isCompletedStatus || isPast;
                    }
                    return isCompletedStatus;
                });

            case "Cancelled":
                return allAppointments.filter(a => a.status === 3);

            default:
                return [];
        }
    };

    const getFollowupStatusDisplay = (followupStatus) => {
        const statusMap = {
            'pending': { text: 'Follow-up Pending', color: '#FF8C00' },
            'completed': { text: 'Follow-up Completed', color: '#18B58A' },
            'scheduled': { text: 'Follow-up Scheduled', color: '#3A7AFE' },
            'cancelled': { text: 'Follow-up Cancelled', color: '#FF4444' }
        };
        return statusMap[followupStatus?.toLowerCase()] || { text: 'No Follow-up', color: '#999' };
    };

    const getPaymentStatusDisplay = (paymentStatus) => {
        const statusMap = {
            'pending': { text: 'Payment Pending', color: '#FF8C00', icon: 'time-outline' },
            'success': { text: 'Payment Completed', color: '#18B58A', icon: 'checkmark-circle-outline' },
            'failed': { text: 'Payment Failed', color: '#FF4444', icon: 'close-circle-outline' },
            'refunded': { text: 'Payment Refunded', color: '#3A7AFE', icon: 'refresh-outline' }
        };
        return statusMap[paymentStatus?.toLowerCase()] || { text: 'Payment Unknown', color: '#999', icon: 'help-outline' };
    };

    const formatDisplayDate = (dateString) => {
        if (!dateString) return 'TODAY';
        try {
            const date = new Date(dateString);
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);

            if (date.toDateString() === today.toDateString()) {
                return 'TODAY';
            } else if (date.toDateString() === tomorrow.toDateString()) {
                return 'TOMORROW';
            } else {
                return date.toLocaleDateString('en-US', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                }).toUpperCase();
            }
        } catch (error) {
            return dateString;
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return '10:00 AM';
        return timeString;
    };

    const getConsultationType = (appointment) => {
        const mode = appointment.mode_consultation?.toLowerCase() || '';
        if (mode.includes('video')) return 'Video Consultation';
        if (mode.includes('voice') || mode.includes('audio')) return 'Voice Consultation';
        return 'Consultation';
    };

    const filteredAppointments = getFilteredAppointments();

    const groupedAppointments = filteredAppointments.reduce((groups, appointment) => {
        const date = formatDisplayDate(appointment.appointment_date);
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(appointment);
        return groups;
    }, {});

    const sortedDates = Object.keys(groupedAppointments).sort((a, b) => {
        if (a === 'TODAY') return -1;
        if (b === 'TODAY') return 1;
        if (a === 'TOMORROW') return -1;
        if (b === 'TOMORROW') return 1;
        return new Date(a) - new Date(b);
    });

    if (loading) {
        return (
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.container}>
                    <View style={styles.fixedHeader}>
                        <Text style={styles.headerTitle}>My Appointments</Text>
                    </View>
                    <View style={styles.tabsContainer}>
                        {["Upcoming", "Completed", "Cancelled"].map(tab => (
                            <TouchableOpacity key={tab} onPress={() => setActiveTab(tab)}>
                                <Text style={[styles.tabText, activeTab === tab && styles.activeTab]}>
                                    {tab}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#18B58A" />
                        <Text style={styles.loadingText}>Loading appointments...</Text>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.fixedHeader}>
                    <Text style={styles.headerTitle}>My Appointments</Text>
                    <TouchableOpacity onPress={onRefresh}>
                        {/* <Ionicons name="calendar-outline" size={24} color="#18B58A" /> */}
                    </TouchableOpacity>
                </View>

                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={["#18B58A"]}
                            tintColor="#18B58A"
                        />
                    }
                >
                    <View style={styles.tabsContainer}>
                        {["Upcoming", "Completed", "Cancelled"].map(tab => (
                            <TouchableOpacity
                                key={tab}
                                style={styles.tabButton}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text
                                    style={[
                                        styles.tabText,
                                        activeTab === tab && styles.activeTab,
                                    ]}
                                >
                                    {tab} ({tab === "Upcoming" ?
                                        allAppointments.filter(a => {
                                            const today = new Date();
                                            today.setHours(0, 0, 0, 0);
                                            const isUpcomingStatus = a.status === 0 || a.status === 1;
                                            if (a.appointment_date) {
                                                const appointmentDate = new Date(a.appointment_date);
                                                appointmentDate.setHours(0, 0, 0, 0);
                                                const isTodayOrFuture = appointmentDate >= today;
                                                return isUpcomingStatus && isTodayOrFuture;
                                            }
                                            return isUpcomingStatus;
                                        }).length :
                                        tab === "Completed" ?
                                            allAppointments.filter(a => {
                                                const today = new Date();
                                                today.setHours(0, 0, 0, 0);
                                                const isCompletedStatus = a.status === 2;
                                                if (a.appointment_date) {
                                                    const appointmentDate = new Date(a.appointment_date);
                                                    appointmentDate.setHours(0, 0, 0, 0);
                                                    const isPast = appointmentDate < today;
                                                    return isCompletedStatus || isPast;
                                                }
                                                return isCompletedStatus;
                                            }).length :
                                            allAppointments.filter(a => a.status === 3).length})
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    {filteredAppointments.length === 0 ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No {activeTab.toLowerCase()} appointments</Text>
                        </View>
                    ) : (
                        sortedDates.map((date) => (
                            <View key={date}>
                                <Text style={styles.dateTitle}>{date}</Text>
                                {groupedAppointments[date].map((appointment) => {
                                    const callEnabled = isCallEnabled(appointment);
                                    const followupDisplay = getFollowupStatusDisplay(appointment.followup_status);
                                    const paymentDisplay = getPaymentStatusDisplay(appointment.payment_status);
                                    const name = appointment.name || "Patient";
                                    const formattedName = formatName(name);
                                    const initials = getInitials(name);
                                    const backgroundColor = getRandomColor(name);

                                    const backendImage = hasBackendImage(appointment);
                                    const showImage = backendImage && !imageErrors[appointment.id];
                                    const imageSource = appointment.profile_img ? { uri: appointment.profile_img } : null;

                                    return (
                                        <TouchableOpacity
                                            key={appointment.id}
                                            style={styles.card}
                                            onPress={() => handleAppointmentPress(appointment)}
                                            activeOpacity={0.7}
                                        >
                                            <View style={styles.topRow}>
                                                <Text style={styles.timeBadge}>
                                                    {formatTime(appointment.appointment_time)}
                                                </Text>
                                            </View>

                                            <View style={styles.infoRow}>
                                                {showImage ? (
                                                    <Image
                                                        source={imageSource}
                                                        style={styles.avatar}
                                                        onError={() => handleImageError(appointment.id)}
                                                    />
                                                ) : (
                                                    <View style={[styles.initialsAvatar, { backgroundColor }]}>
                                                        <Text style={styles.initialsText}>{initials}</Text>
                                                    </View>
                                                )}
                                                <View style={styles.infoContent}>
                                                    <Text style={styles.name}>{formattedName}</Text>
                                                    <Text style={styles.subtitle}>
                                                        {appointment.purpose || 'Consultation'}
                                                    </Text>
                                                    {appointment.comments ? (
                                                        <Text style={styles.address} numberOfLines={1}>
                                                            {appointment.comments}
                                                        </Text>
                                                    ) : null}
                                                </View>
                                            </View>

                                            <View style={styles.callRow}>
                                                <Ionicons
                                                    name={appointment.mode_consultation?.toLowerCase().includes('video') ? "videocam-outline" : "call-outline"}
                                                    size={16}
                                                    color="#555"
                                                />
                                                <Text style={styles.callText}>
                                                    {getConsultationType(appointment)} · {appointment.age || '30'} mins
                                                </Text>
                                            </View>

                                            <View style={styles.statusBadgesRow}>
                                                <View style={[styles.statusBadge, { backgroundColor: followupDisplay.color + '20' }]}>
                                                    <Ionicons
                                                        name="refresh-outline"
                                                        size={12}
                                                        color={followupDisplay.color}
                                                    />
                                                    <Text style={[styles.statusBadgeText, { color: followupDisplay.color }]}>
                                                        {followupDisplay.text}
                                                    </Text>
                                                </View>

                                                <View style={[styles.statusBadge, { backgroundColor: paymentDisplay.color + '20' }]}>
                                                    <Ionicons
                                                        name={paymentDisplay.icon}
                                                        size={12}
                                                        color={paymentDisplay.color}
                                                    />
                                                    <Text style={[styles.statusBadgeText, { color: paymentDisplay.color }]}>
                                                        {paymentDisplay.text}
                                                    </Text>
                                                </View>
                                            </View>

                                            {(appointment.video_link || appointment.phone_number) && (
                                                <View style={styles.linkInfo}>
                                                    <Ionicons
                                                        name={appointment.video_link ? "link-outline" : "call-outline"}
                                                        size={14}
                                                        color="#18B58A"
                                                    />
                                                    <Text style={styles.linkText} numberOfLines={1}>
                                                        {appointment.video_link || appointment.phone_number}
                                                    </Text>
                                                </View>
                                            )}

                                            {(activeTab === "Upcoming" || appointment.status === 0 || appointment.status === 1) && (
                                                <View style={styles.actionRow}>
                                                    <TouchableOpacity
                                                        style={[styles.primaryBtn, !callEnabled && styles.disabledPrimaryBtn]}
                                                        onPress={(e) => handleStartCall(appointment, e)}
                                                        disabled={!callEnabled}
                                                    >
                                                        <Text style={[styles.primaryText, !callEnabled && styles.disabledText]}>
                                                            {appointment.mode_consultation?.toLowerCase().includes('video') ? 'Join Call' : 'Join Call'}
                                                        </Text>
                                                    </TouchableOpacity>

                                                    <TouchableOpacity
                                                        style={styles.supportBtn}
                                                        onPress={(e) => handleNeedSupport(appointment, e)}
                                                    >
                                                        <Ionicons name="headset-outline" size={16} color="#18B58A" />
                                                        <Text style={styles.supportText}>Need Support</Text>
                                                    </TouchableOpacity>
                                                </View>
                                            )}
                                            {(activeTab === "Completed" || appointment.status === 2) && (
                                                <TouchableOpacity
                                                    style={styles.outlineBtnFull}
                                                    onPress={(e) => {
                                                        e.stopPropagation();
                                                        handleAppointmentPress(appointment);
                                                    }}
                                                >
                                                    <Text style={styles.outlineText}>View Details</Text>
                                                </TouchableOpacity>
                                            )}

                                            {(activeTab === "Cancelled" || appointment.status === 3) && (
                                                <TouchableOpacity
                                                    style={styles.outlineBtnFull}
                                                    onPress={(e) => {
                                                        e.stopPropagation();
                                                        handleAppointmentPress(appointment);
                                                    }}
                                                >
                                                    <Text style={styles.outlineText}>View Details</Text>
                                                </TouchableOpacity>
                                            )}
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        ))
                    )}
                </ScrollView>
            </View>
            <BottomNavigator />
        </SafeAreaView>
    );
};

export default MyAppoinmentsScreen;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8F9FB",
    },
    container: {
        flex: 1,
        backgroundColor: "#F8F9FB",
        position: 'relative', 
    },
     fixedHeader: {
        position: 'absolute', 
        top: 0, 
        left: 0, 
        right: 0, 
        zIndex: 10,
        paddingTop: getHeaderPaddingTop(), // ✅ Platform-specific
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#F8F9FB",
        borderBottomColor: "#F0F0F0",
    },
    
    scrollContent: {
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: getScrollPaddingTop(), // ✅ Platform-specific
        paddingBottom: 30,
    },

    headerTitle: {
        fontSize: 26,
        fontWeight: "700",
        color: "#222",
        textAlign: "center",
        alignSelf: "center",
        width: "100%",
    },

    scrollView: {
        flex: 1,
        backgroundColor: "#F8F9FB",
    },

   
    tabsContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 20,
        marginTop: 10,
    },
    tabButton: {
        flex: 1,
        alignItems: "center",
    },
    tabText: {
        fontSize: 14,
        color: "#999",
    },
    activeTab: {
        color: "#18B58A",
        fontWeight: "600",
        borderBottomWidth: 2,
        borderBottomColor: "#18B58A",
        paddingBottom: 4,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 50,
    },
    loadingText: {
        marginTop: 10,
        color: '#666',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 12,
    },
    dateTitle: {
        fontSize: 12,
        color: "#999",
        marginVertical: 10,
    },
    card: {
        backgroundColor: "#FFF",
        borderRadius: 14,
        padding: 14,
        marginBottom: 14,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    topRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 10,
    },
    timeBadge: {
        backgroundColor: "#E9F7F2",
        color: "#18B58A",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
        fontSize: 12,
        fontWeight: "600",
    },
    infoRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    infoContent: {
        flex: 1,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
    },
    initialsAvatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    name: {
        fontSize: 15,
        fontWeight: "600",
        color: "#222",
    },
    subtitle: {
        fontSize: 12,
        color: "#777",
        marginTop: 2,
    },
    address: {
        fontSize: 11,
        color: "#999",
        marginTop: 2,
    },
    callRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 10,
    },
    callText: {
        fontSize: 12,
        color: "#555",
        marginLeft: 6,
    },
    statusBadgesRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        marginTop: 10,
        gap: 8,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: "500",
    },
    linkInfo: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 8,
        backgroundColor: "#F0F9F4",
        padding: 8,
        borderRadius: 6,
    },
    linkText: {
        fontSize: 11,
        color: "#18B58A",
        marginLeft: 4,
        flex: 1,
    },
    actionRow: {
        flexDirection: "row",
        marginTop: 14,
        gap: 8,
    },
    outlineBtn: {
        flex: 1,
        borderWidth: 1,
        borderColor: "#18B58A",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
    },
    outlineBtnFull: {
        borderWidth: 1,
        borderColor: "#18B58A",
        paddingVertical: 10,
        borderRadius: 10,
        marginTop: 14,
        alignItems: "center",
    },
    outlineText: {
        color: "#18B58A",
        fontWeight: "600",
    },
    primaryBtn: {
        flex: 1,
        backgroundColor: "#18B58A",
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: "center",
    },
    primaryText: {
        color: "#FFF",
        fontWeight: "600",
    },
    disabledBtn: {
        borderColor: "#ccc",
        backgroundColor: "#f5f5f5",
    },
    disabledPrimaryBtn: {
        backgroundColor: "#ccc",
    },
    disabledText: {
        color: "#999",
    },
    supportBtn: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        borderWidth: 1,
        borderColor: "#18B58A",
        backgroundColor: "#F0F9F4",
        paddingVertical: 10,
        borderRadius: 10,
    },
    supportText: {
        color: "#18B58A",
        fontWeight: "600",
        fontSize: 13,
    },
});