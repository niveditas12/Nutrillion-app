// app/dietarypreferences.jsx

import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const DietaryPreferences = () => {
    const router = useRouter();

    const [dietType, setDietType] = useState("Vegetarian");
    const [meals, setMeals] = useState("3 Meals");
    const [allergies, setAllergies] = useState(["Dairy", "Peanuts"]);
    const [input, setInput] = useState("");

    const SelectBox = ({ value }) => (
        <TouchableOpacity style={styles.inputBox}>
            <Text style={styles.inputText}>{value}</Text>
            <Ionicons name="chevron-down" size={18} color="#999" />
        </TouchableOpacity>
    );

    const MealBtn = ({ title }) => (
        <TouchableOpacity
            onPress={() => setMeals(title)}
            style={[
                styles.mealBtn,
                meals === title && styles.activeMealBtn,
            ]}
        >
            <Text
                style={[
                    styles.mealText,
                    meals === title && styles.activeMealText,
                ]}
            >
                {title}
            </Text>
        </TouchableOpacity>
    );

    const removeAllergy = (item) => {
        setAllergies(allergies.filter((i) => i !== item));
    };

    const addAllergy = () => {
        if (input.trim() !== "") {
            setAllergies([...allergies, input.trim()]);
            setInput("");
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header */}
                <View style={styles.fixedHeader}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>

                    <Text style={styles.headerTitle}>Dietary Preferences</Text>

                    <View style={{ width: 34 }} />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Progress */}
                    <View style={styles.progressWrap}>
                        <View style={styles.progressRow}>
                            <View style={styles.activeLine} />
                            <View style={styles.activeLine} />
                            <View style={styles.activeLine} />
                            <View style={styles.activeLine} />
                            <View style={styles.grayLine} />
                        </View>

                        <Text style={styles.stepText}>
                            Step 4 of 5: Dietary Preferences
                        </Text>
                    </View>

                    {/* Diet Type */}
                    <Text style={styles.label}>Diet Type</Text>
                    <SelectBox value={dietType} />

                    {/* Allergies */}
                    <Text style={styles.label}>Food Allergies</Text>
                    <View style={styles.allergyBox}>
                        {allergies.map((item, index) => (
                            <View key={index} style={styles.tag}>
                                <Text style={styles.tagText}>{item}</Text>
                                <TouchableOpacity onPress={() => removeAllergy(item)}>
                                    <Ionicons name="close" size={14} color="#333" />
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity style={styles.addBtn}>
                            <Ionicons name="add" size={18} color="#333" />
                        </TouchableOpacity>
                    </View>

                    {/* Meals */}
                    <Text style={styles.label}>Meals per Day</Text>
                    <View style={styles.mealRow}>
                        <MealBtn title="2 Meals" />
                        <MealBtn title="3 Meals" />
                        <MealBtn title="4+ Meals" />
                    </View>

                    {/* Avoid Foods */}
                    <Text style={styles.label}>Foods to Avoid (Optional)</Text>
                    <TextInput
                        placeholder="E.g., Mushrooms, Spicy food..."
                        placeholderTextColor="#999"
                        style={styles.textArea}
                        value={input}
                        onChangeText={setInput}
                    />

                    {/* Button */}
                    {/* Button */}
                    <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={() => router.push("/healthgoal")}
                    >
                        <Text style={styles.saveText}>Save & Next</Text>
                        <Ionicons
                            name="arrow-forward"
                            size={16}
                            color="#fff"
                            style={{ marginLeft: 6 }}
                        />
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default DietaryPreferences;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F7F7F7",
        paddingVertical: height * 0.03,
    },

    container: {
        flex: 1,
        backgroundColor: "#F7F7F7",
    },

    fixedHeader: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        height: 82,
        paddingTop: 40,
        paddingHorizontal: HORIZONTAL_PADDING,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#F7F7F7",
    },

    backBtn: {
        width: 34,
        height: 34,
        borderRadius: 17,
        backgroundColor: "#fff",
        justifyContent: "center",
        alignItems: "center",
    },

    headerTitle: {
        fontSize: 26,
        fontWeight: "700",
        color: "#111",
    },

    scrollContent: {
        paddingTop: 95,
        paddingHorizontal: HORIZONTAL_PADDING,
        paddingBottom: 30,
    },

    progressWrap: {
        backgroundColor: "#F1F1F1",
        borderRadius: 18,
        padding: 16,
        marginBottom: 18,
    },

    progressRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    activeLine: {
        width: "18%",
        height: 4,
        borderRadius: 10,
        backgroundColor: "#59B96A",
    },

    grayLine: {
        width: "18%",
        height: 4,
        borderRadius: 10,
        backgroundColor: "#DDDDDD",
    },

    stepText: {
        fontSize: 11,
        color: "#999",
        textAlign: "center",
        marginTop: 10,
    },

    label: {
        fontSize: 14,
        color: "#9A9A9A",
        marginBottom: 7,
        marginTop: 12,
        fontWeight: "500",
    },

    inputBox: {
        height: 50,
        borderRadius: 10,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ECECEC",
        paddingHorizontal: 14,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },

    inputText: {
        fontSize: 15,
        color: "#111",
    },

    allergyBox: {
        flexDirection: "row",
        flexWrap: "wrap",
        backgroundColor: "#fff",
        borderRadius: 10,
        borderWidth: 1,
        borderColor: "#ECECEC",
        padding: 10,
    },

    tag: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F1F1F1",
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 20,
        marginRight: 6,
        marginBottom: 6,
    },

    tagText: {
        marginRight: 6,
        fontSize: 12,
    },

    addBtn: {
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 8,
    },

    mealRow: {
        flexDirection: "row",
        justifyContent: "space-between",
    },

    mealBtn: {
        width: "31%",
        height: 46,
        borderRadius: 10,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ECECEC",
        justifyContent: "center",
        alignItems: "center",
    },

    activeMealBtn: {
        backgroundColor: "#59B96A",
        borderColor: "#59B96A",
    },

    mealText: {
        fontSize: 13,
        color: "#333",
    },

    activeMealText: {
        color: "#fff",
    },

    textArea: {
        height: 80,
        borderRadius: 10,
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: "#ECECEC",
        padding: 12,
        textAlignVertical: "top",
    },

    saveBtn: {
        marginTop: 34,
        height: 52,
        borderRadius: 12,
        backgroundColor: "#59B96A",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
    },

    saveText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "700",
    },
});