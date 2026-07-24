import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";


const FollowUpBooking = () => {
    const router = useRouter();
    const dates = [
        { d: "Mon", n: "14" },
        { d: "Tue", n: "15", active: true },
        { d: "Wed", n: "16" },
        { d: "Thu", n: "17" },
        { d: "Fri", n: "18" },
    ];

    const times = [
        "08:00 AM",
        "10:00 AM",
        "11:30 AM",
        "01:00 PM",
        "02:30 PM",
        "04:00 PM"
    ];

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.header}>

                    <TouchableOpacity
                        style={styles.back}
                        onPress={() => router.back()}
                    >
   <Ionicons
                            name="chevron-back"
                            size={20}
                            color="#222"
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerText}>
                        Book Follow-up
                    </Text>
                    <View style={{ width: 30 }} />
                </View>
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scroll}
                >
                    <View style={styles.doctorCard}>
                        <View style={styles.avatar} />
                        <View>
                            <Text style={styles.doctorName}>
                                Dr. Emily Chen
                            </Text>

                            <Text style={styles.sub}>
                                Lead Clinical Nutritionist
                            </Text>
                        </View>
                    </View>
                    <Text style={styles.label}>
                        Select Date
                    </Text>
                    <View style={styles.monthRow}>
                        <Text />
                        <Text style={styles.month}>
                            October 2026
                        </Text>
                    </View>
                    <View style={styles.row}>
                        {
                            dates.map((item, i) => (

                                <TouchableOpacity
                                    key={i}
                                    style={[
                                        styles.dateBox,
                                        item.active && styles.activeBox
                                    ]}
                                >

                                    <Text
                                        style={[
                                            styles.day,
                                            item.active && styles.white
                                        ]}
                                    >
                                        {item.d}
                                    </Text>

                                    <Text
                                        style={[
                                            styles.num,
                                            item.active && styles.white
                                        ]}
                                    >
                                        {item.n}
                                    </Text>
                                </TouchableOpacity>
                            ))
                        }
                    </View>
                    <Text style={styles.label}>
                        Select Time
                    </Text>
                    <View style={styles.timeGrid}>
                        {
                            times.map((t, i) => (

                                <TouchableOpacity
                                    key={i}
                                    style={[
                                        styles.timeBox,
                                        i === 1 && styles.selectedTime
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.timeText,
                                            i === 1 && styles.greenText
                                        ]}
                                    >
                                        {t}
                                    </Text>

                                </TouchableOpacity>

                            ))
                        }
                    </View>
                    <Text style={styles.label}>
                        Consultation Mode
                    </Text>
                    <View style={styles.modeRow}>
                        <View style={styles.modeActive}>
                            <View style={styles.modeIcon}>
                                <Ionicons
                                    name="videocam"
                                    size={18}
                                    color="#fff"
                                />
                            </View>
                            <View>
                                <Text style={styles.modeTitle}>
                                    Video Call
                                </Text>

                                <Text style={styles.small}>
                                    Standard session
                                </Text>
                            </View>
                            <View style={styles.radio}>
                                <View style={styles.dot} />
                            </View>
                        </View>
                        <View style={styles.mode}>
                            <Ionicons
                                name="call-outline"
                                size={20}
                                color="#58b96b"
                            />
                            <View>
                                <Text style={styles.modeTitle}>
                                    Voice Call
                                </Text>
                                <Text style={styles.small}>
                                    Audio only
                                </Text>
                            </View>
                            <View style={styles.radio} />
                        </View>
                    </View>
                    <View style={styles.bottom}>
                        <View>
                            <Text style={styles.fee}>
                                Consultation Fee
                            </Text>

                        </View>
                        <Text style={styles.price}>
                            $49.00
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.button}
                    >
 <Text style={styles.btnText}>
                            Confirm Booking
                        </Text>
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </SafeAreaView>
    )
}

export default FollowUpBooking;



const styles = StyleSheet.create({

    safeArea: {
        flex: 1,
        backgroundColor: "#f7f7f7"
    },

    container: {
        flex: 1,
        backgroundColor: "#f7f7f7"
    },


    header: {
        height: 82,
        paddingTop: 40,
        paddingHorizontal: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between"
    },


    back: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        elevation: 2
    },


    headerText: {
        fontSize: 15,
        fontWeight: "700",
    },



    scroll: {
        paddingHorizontal: 16,
        paddingBottom: 25
    },



    doctorCard: {
        backgroundColor: "#fff",
        height: 55,
        borderRadius: 10,
        padding: 10,
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 20
    },


    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: "#ddd",
        marginRight: 10
    },


    doctorName: {
        fontSize: 12,
        fontWeight: "700"
    },

    sub: {
        fontSize: 10,
        color: "#999"
    },


    label: {
        fontSize: 13,
        fontWeight: "700",
        marginTop: 10,
        marginBottom: 10
    },


    monthRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    month: {
        fontSize: 11,
        color: "#999"
    },


    row: {
        flexDirection: "row",
        justifyContent: "space-between"
    },


    dateBox: {
        width: 52,
        height: 40,
        backgroundColor: "#fff",
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center"
    },


    activeBox: {
        backgroundColor: "#58b96b"
    },


    day: {
        fontSize: 10,
        color: "#777"
    },

    num: {
        fontSize: 13,
        fontWeight: "700"
    },

    white: {
        color: "#fff"
    },


    timeGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8
    },


    timeBox: {
        width: "31%",
        height: 32,
        backgroundColor: "#fff",
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center"
    },


    selectedTime: {
        borderWidth: 1,
        borderColor: "#58b96b"
    },


    timeText: {
        fontSize: 10
    },

    greenText: {
        color: "#58b96b",
        fontWeight: "700"
    },



    modeRow: {
        flexDirection: "row",
        gap: 10
    },


    modeActive: {
        width: "48%",
        height: 100,
        backgroundColor: "#fff",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#58b96b",
        padding: 10
    },


    mode: {
        width: "48%",
        height: 100,
        backgroundColor: "#fff",
        borderRadius: 8,
        padding: 10,
        flexDirection: "row",
        alignItems: "center",
        gap: 8
    },


    modeIcon: {
        backgroundColor: "#58b96b",
        width: 25,
        height: 25,
        borderRadius: 5,
        alignItems: "center",
        justifyContent: "center"
    },


    modeTitle: {
        fontSize: 11,
        fontWeight: "700",
        marginTop: 8
    },


    small: {
        fontSize: 9,
        color: "#999"
    },


    radio: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: "#58b96b",
        marginLeft: "auto"
    },


    dot: {
        width: 7,
        height: 7,
        borderRadius: 5,
        backgroundColor: "#58b96b",
        margin: 2
    },



    bottom: {
        marginTop: 20,
        flexDirection: "row",
        justifyContent: "space-between"
    },


    fee: {
        fontSize: 10,
        color: "#999"
    },

    price: {
        fontWeight: "700",
        fontSize: 14
    },


    button: {
        height: 40,
        backgroundColor: "#58b96b",
        borderRadius: 7,
        alignItems: "center",
        justifyContent: "center",
        marginTop: 10
    },

    btnText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "700"
    }


});