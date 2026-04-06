import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    Image,
    Linking,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";
import { useToast } from "../components/contexts/ToastContext";

const { height, width } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const AppointmentDetails = () => {
    const router = useRouter();
    const { appointmentData } = useLocalSearchParams();
    const { showToast } = useToast();

    const appointment = JSON.parse(appointmentData || '{}');

    const [imageError, setImageError] = useState(false);

    const handleReschedule = () => {
        showToast("Rescheduling is currently disabled", "error");
    };

    const handleStartCall = () => {
        const mode = appointment.mode_consultation?.toLowerCase() || '';

        if (mode.includes('video')) {
            const videoLink = appointment.video_call_link || appointment.video_link;
            if (!videoLink) {
                showToast("Video call link not available yet", "error");
                return;
            }
            Linking.openURL(videoLink).catch(() => {
                showToast("Could not open video call link", "error");
            });
        } else if (mode.includes('voice') || mode.includes('audio')) {
            const audioNumber = appointment.audio_number || appointment.phone_number;
            if (!audioNumber) {
                showToast("Audio call number not available yet", "error");
                return;
            }
            Linking.openURL(`tel:${audioNumber}`).catch(() => {
                showToast("Could not open phone dialer", "error");
            });
        } else {
            showToast("Consultation type not supported", "error");
        }
    };

    const isCallEnabled = () => {
        const mode = appointment.mode_consultation?.toLowerCase() || '';

        if (mode.includes('video')) {
            const videoLink = appointment.video_call_link || appointment.video_link;
            return videoLink && videoLink.trim() !== '';
        } else if (mode.includes('voice') || mode.includes('audio')) {
            const audioNumber = appointment.audio_number || appointment.phone_number;
            return audioNumber && audioNumber.trim() !== '';
        }
        return false;
    };

    const hasBackendImage = () => {
        return appointment.profile_img && appointment.profile_img !== "";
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

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            return dateString;
        }
    };

    const formatTime = (timeString) => {
        if (!timeString) return 'N/A';
        return timeString;
    };

    const getInitials = (name) => {
        if (!name) return '?';
        return name.charAt(0).toUpperCase();
    };

    const formatName = (name) => {
        if (!name) return 'Doctor';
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

    const handleNeedSupport = () => {
        router.push("/helpsupport");
    };

    const followupDisplay = getFollowupStatusDisplay(appointment.followup_status);
    const paymentDisplay = getPaymentStatusDisplay(appointment.payment_status);
    const callEnabled = isCallEnabled();
    const name = appointment.name || "Doctor";
    const formattedName = formatName(name);
    const initials = getInitials(name);
    const backgroundColor = getRandomColor(name);

    const backendImage = hasBackendImage();
    const showImage = backendImage && !imageError;
    const imageSource = appointment.profile_img ? { uri: appointment.profile_img } : null;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header - Updated with left alignment and proper spacing */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={22} color="#222" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Appointment Details</Text>
                </View>

                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.doctorCard}>
                        <View style={styles.doctorTopRow}>
                            {showImage ? (
                                <Image
                                    source={imageSource}
                                    style={styles.doctorAvatar}
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                <View style={[styles.initialsAvatar, { backgroundColor }]}>
                                    <Text style={styles.initialsText}>{initials}</Text>
                                </View>
                            )}

                            <View style={{ flex: 1 }}>
                                <Text style={styles.doctorName}>{formattedName}</Text>
                                <Text style={styles.doctorSpeciality}>
                                    {appointment.purpose}
                                </Text>

                                <View style={styles.ratingRow}>
                                    <Ionicons name="star" size={14} color="#FFC107" />
                                    <Text style={styles.ratingText}>
                                        4.9 <Text style={styles.reviewText}>(120+ Reviews)</Text>
                                    </Text>
                                </View>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        <View style={styles.dateTimeRow}>
                            <View style={styles.dateTimeItem}>
                                <Ionicons name="calendar-outline" size={16} color="#18B58A" />
                                <Text style={styles.dateTimeText}>
                                    {formatDate(appointment.appointment_date)}
                                </Text>
                            </View>

                            <View style={styles.dateTimeItem}>
                                <Ionicons name="time-outline" size={16} color="#18B58A" />
                                <Text style={styles.dateTimeText}>
                                    {formatTime(appointment.appointment_time)}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.statusCard}>
                        <Text style={styles.cardTitle}>Status Information</Text>

                        <View style={styles.statusRow}>
                            <View style={[styles.statusBadge, { backgroundColor: followupDisplay.color + '20' }]}>
                                <Ionicons name="refresh-outline" size={16} color={followupDisplay.color} />
                                <Text style={[styles.statusBadgeText, { color: followupDisplay.color }]}>
                                    {followupDisplay.text}
                                </Text>
                            </View>

                            <View style={[styles.statusBadge, { backgroundColor: paymentDisplay.color + '20' }]}>
                                <Ionicons name={paymentDisplay.icon} size={16} color={paymentDisplay.color} />
                                <Text style={[styles.statusBadgeText, { color: paymentDisplay.color }]}>
                                    {paymentDisplay.text}
                                </Text>
                            </View>
                        </View>
                    </View>

                    <View style={styles.infoCard}>
                        <Text style={styles.cardTitle}>Appointment Information</Text>

                        <View style={styles.infoRow}>
                            <Ionicons name="calendar-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Date</Text>
                                <Text style={styles.infoValue}>{formatDate(appointment.appointment_date)}</Text>
                            </View>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="time-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Time</Text>
                                <Text style={styles.infoValue}>{formatTime(appointment.appointment_time)}</Text>
                            </View>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="person-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Age</Text>
                                <Text style={styles.infoValue}>{(appointment.age)} years</Text>
                            </View>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="document-text-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Purpose</Text>
                                <Text style={styles.infoValue}>{appointment.purpose || 'General Consultation'}</Text>
                            </View>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons
                                name={appointment.mode_consultation?.toLowerCase().includes('video') ? "videocam-outline" : "call-outline"}
                                size={20}
                                color="#18B58A"
                            />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Consultation Mode</Text>
                                <Text style={styles.infoValue}>
                                    {appointment.mode_consultation || 'Not specified'}
                                </Text>
                            </View>
                        </View>

                        {appointment.comments && (
                            <View style={styles.infoRow}>
                                <Ionicons name="chatbubble-outline" size={20} color="#18B58A" />
                                <View style={styles.infoContent}>
                                    <Text style={styles.infoLabel}>Comments</Text>
                                    <Text style={styles.infoValue}>{appointment.comments}</Text>
                                </View>
                            </View>
                        )}
                    </View>

                    <View style={styles.contactCard}>
                        <Text style={styles.cardTitle}>Contact Information</Text>

                        <View style={styles.infoRow}>
                            <Ionicons name="mail-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Email</Text>
                                <Text style={styles.infoValue}>{appointment.email || 'Not provided'}</Text>
                            </View>
                        </View>

                        <View style={styles.infoRow}>
                            <Ionicons name="call-outline" size={20} color="#18B58A" />
                            <View style={styles.infoContent}>
                                <Text style={styles.infoLabel}>Phone</Text>
                                <Text style={styles.infoValue}>{appointment.phone || 'Not provided'}</Text>
                            </View>
                        </View>
                    </View>

                    {(appointment.video_call_link || appointment.video_link || appointment.audio_number || appointment.phone_number) && (
                        <View style={styles.linkCard}>
                            <Text style={styles.cardTitle}>Call Information</Text>
                            <View style={styles.linkContainer}>
                                <Ionicons
                                    name={(appointment.video_call_link || appointment.video_link) ? "link-outline" : "call-outline"}
                                    size={20}
                                    color="#18B58A"
                                />
                                <Text style={styles.linkText} numberOfLines={2}>
                                    {appointment.video_call_link || appointment.video_link || appointment.audio_number || appointment.phone_number}
                                </Text>
                            </View>
                        </View>
                    )}

                    {(appointment.status === 0 || appointment.status === 1) && (
                        <View style={styles.actionContainer}>
                            <TouchableOpacity
                                style={styles.supportBtn}
                                onPress={handleNeedSupport}
                            >
                                <Ionicons name="headset-outline" size={20} color="#18B58A" />
                                <Text style={styles.supportText}>Need Support</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.callBtn, !callEnabled && styles.disabledPrimaryBtn]}
                                onPress={handleStartCall}
                                disabled={!callEnabled}
                            >
                                <Ionicons
                                    name={appointment.mode_consultation?.toLowerCase().includes('video') ? "videocam" : "call"}
                                    size={20}
                                    color="#FFF"
                                />
                                <Text style={[styles.callText, !callEnabled && styles.disabledText]}>
                                    {appointment.mode_consultation?.toLowerCase().includes('video') ? 'Join Video Call' : 'Join Call'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default AppointmentDetails;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8F9FB",
        paddingVertical: height * 0.030
    },
    container: {
        flex: 1,
        backgroundColor: "#F8F9FB",
    },
    /* Header - Updated */
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingTop: 40,
        paddingBottom: 15,
        gap: 12,
        backgroundColor: "#F8F9FB",
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: "#F0F0F0",
        alignItems: "center",
        justifyContent: "center",
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#222",
    },
    scrollContent: {
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingBottom: 20,
    },
    doctorCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    doctorTopRow: {
        flexDirection: "row",
        alignItems: "center",
    },
    doctorAvatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 14,
    },
    initialsAvatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        marginRight: 14,
        justifyContent: 'center',
        alignItems: 'center',
    },
    initialsText: {
        fontSize: 24,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    doctorName: {
        fontSize: 16,
        fontWeight: "700",
        color: "#222",
    },
    doctorSpeciality: {
        fontSize: 13,
        color: "#777",
        marginTop: 2,
    },
    ratingRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
        gap: 4,
    },
    ratingText: {
        fontSize: 13,
        fontWeight: "600",
        color: "#222",
    },
    reviewText: {
        fontSize: 12,
        fontWeight: "400",
        color: "#777",
    },
    divider: {
        height: 1,
        backgroundColor: "#EEE",
        marginVertical: 14,
    },
    dateTimeRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    dateTimeItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    dateTimeText: {
        fontSize: 13,
        fontWeight: "500",
        color: "#222",
    },
    profileCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        flexDirection: "row",
        alignItems: "center",
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    profileImage: {
        width: 70,
        height: 70,
        borderRadius: 35,
        marginRight: 16,
    },
    profileInfo: {
        flex: 1,
    },
    patientName: {
        fontSize: 20,
        fontWeight: "700",
        color: "#222",
        marginBottom: 8,
    },
    patientDetails: {
        flexDirection: "row",
        gap: 8,
    },
    detailChip: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0F0F0",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    detailChipText: {
        fontSize: 12,
        color: "#666",
    },
    infoCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    statusCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    contactCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    linkCard: {
        backgroundColor: "#FFF",
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#222",
        marginBottom: 16,
    },
    infoRow: {
        flexDirection: "row",
        marginBottom: 16,
    },
    infoContent: {
        flex: 1,
        marginLeft: 12,
    },
    infoLabel: {
        fontSize: 12,
        color: "#999",
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 14,
        color: "#222",
        fontWeight: "500",
    },
    statusRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 12,
        marginBottom: 16,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    statusBadgeText: {
        fontSize: 13,
        fontWeight: "500",
    },
    appointmentIdRow: {
        flexDirection: "row",
        alignItems: "center",
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: "#F0F0F0",
    },
    appointmentIdLabel: {
        fontSize: 13,
        color: "#999",
        marginRight: 8,
    },
    appointmentIdValue: {
        fontSize: 13,
        color: "#222",
        fontWeight: "600",
    },
    linkContainer: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0F9F4",
        padding: 12,
        borderRadius: 8,
        gap: 8,
    },
    linkText: {
        flex: 1,
        fontSize: 13,
        color: "#18B58A",
    },
    actionContainer: {
        marginTop: 8,
        gap: 12,
    },
    rescheduleBtn: {
        backgroundColor: "#FFF",
        borderWidth: 1,
        borderColor: "#18B58A",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
    },
    rescheduleText: {
        color: "#18B58A",
        fontSize: 16,
        fontWeight: "600",
    },
    callBtn: {
        backgroundColor: "#18B58A",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
    },
    callText: {
        color: "#FFF",
        fontSize: 16,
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
        backgroundColor: "#F0F9F4",
        borderWidth: 1,
        borderColor: "#18B58A",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "center",
        gap: 8,
    },
    supportText: {
        color: "#18B58A",
        fontSize: 16,
        fontWeight: "600",
    },
});