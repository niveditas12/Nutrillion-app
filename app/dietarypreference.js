import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { getProfileStepDetails, updateProfileStep } from "../apis/api";

const { height } = Dimensions.get("window");
const HORIZONTAL_PADDING = 20;

const DietaryPreferences = () => {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [dietaryData, setDietaryData] = useState({
        foodHabits: "", foodCulture: "", snackingHabit: false, snacksDetails: "",
        eatOutsideFood: false, outsideFoodFrequency: "", teaConsumption: false,
        teaCupsPerDay: "", coffeeConsumption: false, coffeeCupsPerDay: "",
        softDrinksConsumption: false, softDrinksFrequency: "", sweetsConsumption: "",
        cookingOil: "", breakfastTime: "", breakfastMenu: "", lunchTime: "", lunchMenu: "",
        eveningSnackTime: "", eveningSnackMenu: "", dinnerTime: "", dinnerMenu: "",
        postDinnerConsumption: "", snackAfterDinner: false, afterDinnerSnacks: "",
        packagedFoodsConsumption: false, packagedFoodsDetails: "",
        weekendEatingPattern: false, weekendEatingDetails: "",
        foodSensitivities: false, foodSensitivitiesDetails: "",
        foodAllergies: false, foodAllergiesDetails: ""
    });

    const [formErrors, setFormErrors] = useState({});

    const handleInputChange = (field, value) => {
        setDietaryData(prev => ({ ...prev, [field]: value }));
        if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: "" }));
    };

    const validateForm = () => {
        const errors = {};
        if (!dietaryData.foodHabits) errors.foodHabits = "Food habits required";
        if (!dietaryData.foodCulture) errors.foodCulture = "Food culture required";
        if (!dietaryData.sweetsConsumption) errors.sweetsConsumption = "Select sweets consumption";
        if (!dietaryData.cookingOil) errors.cookingOil = "Select cooking oil";
        
        if (dietaryData.snackingHabit && !dietaryData.snacksDetails) errors.snacksDetails = "Specify snacks";
        if (dietaryData.eatOutsideFood && !dietaryData.outsideFoodFrequency) errors.outsideFoodFrequency = "Select frequency";
        if (dietaryData.teaConsumption && !dietaryData.teaCupsPerDay) errors.teaCupsPerDay = "Enter cups";
        if (dietaryData.coffeeConsumption && !dietaryData.coffeeCupsPerDay) errors.coffeeCupsPerDay = "Enter cups";
        if (dietaryData.softDrinksConsumption && !dietaryData.softDrinksFrequency) errors.softDrinksFrequency = "Select frequency";
        if (dietaryData.snackAfterDinner && !dietaryData.afterDinnerSnacks) errors.afterDinnerSnacks = "Specify snacks";
        if (dietaryData.packagedFoodsConsumption && !dietaryData.packagedFoodsDetails) errors.packagedFoodsDetails = "Specify foods";
        if (dietaryData.weekendEatingPattern && !dietaryData.weekendEatingDetails) errors.weekendEatingDetails = "Specify difference";
        if (dietaryData.foodSensitivities && !dietaryData.foodSensitivitiesDetails) errors.foodSensitivitiesDetails = "Specify sensitivities";
        if (dietaryData.foodAllergies && !dietaryData.foodAllergiesDetails) errors.foodAllergiesDetails = "Specify allergies";
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const fetchDietaryData = async () => {
        setLoading(true);
        try {
            const res = await getProfileStepDetails();
            if (res?.status) {
                const fields = res?.profile_completion?.steps?.dietary?.fields || [];
                const fieldMap = {};
                fields.forEach(item => fieldMap[item.name] = item.value);
                
                setDietaryData({
                    foodHabits: fieldMap.foodHabits || "", foodCulture: fieldMap.foodCulture || "",
                    snackingHabit: fieldMap.snackingHabit || false, snacksDetails: fieldMap.snacksDetails || "",
                    eatOutsideFood: fieldMap.eatOutsideFood || false, outsideFoodFrequency: fieldMap.outsideFoodFrequency || "",
                    teaConsumption: fieldMap.teaConsumption || false, teaCupsPerDay: fieldMap.teaCupsPerDay || "",
                    coffeeConsumption: fieldMap.coffeeConsumption || false, coffeeCupsPerDay: fieldMap.coffeeCupsPerDay || "",
                    softDrinksConsumption: fieldMap.softDrinksConsumption || false,
                    softDrinksFrequency: fieldMap.softDrinksFrequency || "", sweetsConsumption: fieldMap.sweetsConsumption || "",
                    cookingOil: fieldMap.cookingOil || "", breakfastTime: fieldMap.breakfastTime || "",
                    breakfastMenu: fieldMap.breakfastMenu || "", lunchTime: fieldMap.lunchTime || "",
                    lunchMenu: fieldMap.lunchMenu || "", eveningSnackTime: fieldMap.eveningSnackTime || "",
                    eveningSnackMenu: fieldMap.eveningSnackMenu || "", dinnerTime: fieldMap.dinnerTime || "",
                    dinnerMenu: fieldMap.dinnerMenu || "", postDinnerConsumption: fieldMap.postDinnerConsumption || "",
                    snackAfterDinner: fieldMap.snackAfterDinner || false, afterDinnerSnacks: fieldMap.afterDinnerSnacks || "",
                    packagedFoodsConsumption: fieldMap.packagedFoodsConsumption || false,
                    packagedFoodsDetails: fieldMap.packagedFoodsDetails || "",
                    weekendEatingPattern: fieldMap.weekendEatingPattern || false,
                    weekendEatingDetails: fieldMap.weekendEatingDetails || "",
                    foodSensitivities: fieldMap.foodSensitivities || false,
                    foodSensitivitiesDetails: fieldMap.foodSensitivitiesDetails || "",
                    foodAllergies: fieldMap.foodAllergies || false,
                    foodAllergiesDetails: fieldMap.foodAllergiesDetails || ""
                });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to load dietary data");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!validateForm()) { Alert.alert("Error", "Please fill all required fields"); return; }
        setSaving(true);
        try {
            const response = await updateProfileStep("dietary", {
                foodHabits: dietaryData.foodHabits || null, foodCulture: dietaryData.foodCulture || null,
                snackingHabit: dietaryData.snackingHabit || false, snacksDetails: dietaryData.snacksDetails || null,
                eatOutsideFood: dietaryData.eatOutsideFood || false, outsideFoodFrequency: dietaryData.outsideFoodFrequency || null,
                teaConsumption: dietaryData.teaConsumption || false, teaCupsPerDay: dietaryData.teaCupsPerDay ? parseInt(dietaryData.teaCupsPerDay) : null,
                coffeeConsumption: dietaryData.coffeeConsumption || false, coffeeCupsPerDay: dietaryData.coffeeCupsPerDay ? parseInt(dietaryData.coffeeCupsPerDay) : null,
                softDrinksConsumption: dietaryData.softDrinksConsumption || false,
                softDrinksFrequency: dietaryData.softDrinksFrequency || null, sweetsConsumption: dietaryData.sweetsConsumption || null,
                cookingOil: dietaryData.cookingOil || null, breakfastTime: dietaryData.breakfastTime || null,
                breakfastMenu: dietaryData.breakfastMenu || null, lunchTime: dietaryData.lunchTime || null,
                lunchMenu: dietaryData.lunchMenu || null, eveningSnackTime: dietaryData.eveningSnackTime || null,
                eveningSnackMenu: dietaryData.eveningSnackMenu || null, dinnerTime: dietaryData.dinnerTime || null,
                dinnerMenu: dietaryData.dinnerMenu || null, postDinnerConsumption: dietaryData.postDinnerConsumption || null,
                snackAfterDinner: dietaryData.snackAfterDinner || false, afterDinnerSnacks: dietaryData.afterDinnerSnacks || null,
                packagedFoodsConsumption: dietaryData.packagedFoodsConsumption || false,
                packagedFoodsDetails: dietaryData.packagedFoodsDetails || null,
                weekendEatingPattern: dietaryData.weekendEatingPattern || false,
                weekendEatingDetails: dietaryData.weekendEatingDetails || null,
                foodSensitivities: dietaryData.foodSensitivities || false,
                foodSensitivitiesDetails: dietaryData.foodSensitivitiesDetails || null,
                foodAllergies: dietaryData.foodAllergies || false,
                foodAllergiesDetails: dietaryData.foodAllergiesDetails || null
            });
            if (response?.status) {
                Alert.alert("Success", "Dietary preferences saved!");
                router.push("/healthgoal");
            } else Alert.alert("Error", response?.message || "Failed to save");
        } catch (error) {
            Alert.alert("Error", error.message);
        } finally {
            setSaving(false);
        }
    };

    useEffect(() => { fetchDietaryData(); }, []);

    if (loading) return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#59B96A" /></View>;

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                {/* Header - Fixed (NO absolute positioning) */}
                <View style={styles.fixedHeader}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={20} color="#111" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Dietary Preferences</Text>
                    <View style={{ width: 34 }} />
                </View>

                {/* ScrollView - Updated */}
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.progressWrap}>
                        <View style={styles.progressRow}>
                            <View style={styles.activeLine} /><View style={styles.activeLine} />
                            <View style={styles.activeLine} /><View style={styles.activeLine} />
                            <View style={styles.grayLine} />
                        </View>
                        <Text style={styles.stepText}>Step 4 of 5: Dietary Preferences</Text>
                    </View>

                    <Text style={styles.label}>Food Habits *</Text>
                    <TouchableOpacity style={styles.inputBox}>
                        <Text style={styles.inputText}>{dietaryData.foodHabits || "Select"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#999" />
                    </TouchableOpacity>
                    {formErrors.foodHabits && <Text style={styles.errorText}>{formErrors.foodHabits}</Text>}

                    <Text style={styles.label}>Food Culture *</Text>
                    <TouchableOpacity style={styles.inputBox}>
                        <Text style={styles.inputText}>{dietaryData.foodCulture || "Select"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#999" />
                    </TouchableOpacity>
                    {formErrors.foodCulture && <Text style={styles.errorText}>{formErrors.foodCulture}</Text>}

                    <Text style={styles.label}>Snacking Habit?</Text>
                    <View style={styles.row}>
                        <TouchableOpacity style={[styles.yesNoBtn, dietaryData.snackingHabit && styles.activeYesNo]} onPress={() => handleInputChange("snackingHabit", true)}>
                            <Text style={[styles.yesNoText, dietaryData.snackingHabit && styles.activeYesNoText]}>Yes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.yesNoBtn, !dietaryData.snackingHabit && styles.activeYesNo]} onPress={() => handleInputChange("snackingHabit", false)}>
                            <Text style={[styles.yesNoText, !dietaryData.snackingHabit && styles.activeYesNoText]}>No</Text>
                        </TouchableOpacity>
                    </View>

                    {dietaryData.snackingHabit && (
                        <>
                            <TextInput style={styles.textArea} multiline placeholder="What do you eat?" value={dietaryData.snacksDetails} onChangeText={(t) => handleInputChange("snacksDetails", t)} />
                            {formErrors.snacksDetails && <Text style={styles.errorText}>{formErrors.snacksDetails}</Text>}
                        </>
                    )}

                    <Text style={styles.label}>Food Sensitivities?</Text>
                    <View style={styles.row}>
                        <TouchableOpacity style={[styles.yesNoBtn, dietaryData.foodSensitivities && styles.activeYesNo]} onPress={() => handleInputChange("foodSensitivities", true)}>
                            <Text style={[styles.yesNoText, dietaryData.foodSensitivities && styles.activeYesNoText]}>Yes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.yesNoBtn, !dietaryData.foodSensitivities && styles.activeYesNo]} onPress={() => handleInputChange("foodSensitivities", false)}>
                            <Text style={[styles.yesNoText, !dietaryData.foodSensitivities && styles.activeYesNoText]}>No</Text>
                        </TouchableOpacity>
                    </View>

                    {dietaryData.foodSensitivities && (
                        <>
                            <TextInput style={styles.textArea} multiline placeholder="Specify sensitivities (e.g., Lactose, Gluten)" value={dietaryData.foodSensitivitiesDetails} onChangeText={(t) => handleInputChange("foodSensitivitiesDetails", t)} />
                            {formErrors.foodSensitivitiesDetails && <Text style={styles.errorText}>{formErrors.foodSensitivitiesDetails}</Text>}
                        </>
                    )}

                    <Text style={styles.label}>Food Allergies?</Text>
                    <View style={styles.row}>
                        <TouchableOpacity style={[styles.yesNoBtn, dietaryData.foodAllergies && styles.activeYesNo]} onPress={() => handleInputChange("foodAllergies", true)}>
                            <Text style={[styles.yesNoText, dietaryData.foodAllergies && styles.activeYesNoText]}>Yes</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.yesNoBtn, !dietaryData.foodAllergies && styles.activeYesNo]} onPress={() => handleInputChange("foodAllergies", false)}>
                            <Text style={[styles.yesNoText, !dietaryData.foodAllergies && styles.activeYesNoText]}>No</Text>
                        </TouchableOpacity>
                    </View>

                    {dietaryData.foodAllergies && (
                        <>
                            <TextInput style={styles.textArea} multiline placeholder="Specify allergies (e.g., Peanuts, Shellfish)" value={dietaryData.foodAllergiesDetails} onChangeText={(t) => handleInputChange("foodAllergiesDetails", t)} />
                            {formErrors.foodAllergiesDetails && <Text style={styles.errorText}>{formErrors.foodAllergiesDetails}</Text>}
                        </>
                    )}

                    <Text style={styles.label}>Sweets Consumption *</Text>
                    <TouchableOpacity style={styles.inputBox}>
                        <Text style={styles.inputText}>{dietaryData.sweetsConsumption || "Select"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#999" />
                    </TouchableOpacity>
                    {formErrors.sweetsConsumption && <Text style={styles.errorText}>{formErrors.sweetsConsumption}</Text>}

                    <Text style={styles.label}>Cooking Oil *</Text>
                    <TouchableOpacity style={styles.inputBox}>
                        <Text style={styles.inputText}>{dietaryData.cookingOil || "Select"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#999" />
                    </TouchableOpacity>
                    {formErrors.cookingOil && <Text style={styles.errorText}>{formErrors.cookingOil}</Text>}

                    <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
                        <Text style={styles.saveText}>{saving ? "Saving..." : "Save & Next"}</Text>
                        {!saving && <Ionicons name="arrow-forward" size={16} color="#fff" />}
                    </TouchableOpacity>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

export default DietaryPreferences;

// ============================================
// STYLES - FIXED (Same as PersonalInfoScreen)
// ============================================
const styles = StyleSheet.create({
    // ✅ Changed: Removed paddingVertical
    safeArea: { flex: 1, backgroundColor: "#F7F7F7" },
    container: { flex: 1, backgroundColor: "#F7F7F7" },
    loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
    
    // ✅ Changed: Removed position:absolute, added borderBottom
    fixedHeader: { 
        height: 82, 
        paddingTop: 40, 
        paddingHorizontal: HORIZONTAL_PADDING, 
        flexDirection: "row", 
        alignItems: "center", 
        justifyContent: "space-between", 
        backgroundColor: "#F7F7F7",
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    
    backBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    headerTitle: { fontSize: 26, fontWeight: "700", color: "#111" },
    
    // ✅ Added: New style
    scrollView: {
        flex: 1,
        backgroundColor: "#F7F7F7",
    },
    
    // ✅ Changed: paddingTop from 95 to 10
    scrollContent: { 
        paddingTop: 10, 
        paddingHorizontal: HORIZONTAL_PADDING, 
        paddingBottom: 30 
    },
    
    progressWrap: { backgroundColor: "#F1F1F1", borderRadius: 18, padding: 16, marginBottom: 18 },
    progressRow: { flexDirection: "row", justifyContent: "space-between" },
    activeLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#59B96A" },
    grayLine: { width: "18%", height: 4, borderRadius: 10, backgroundColor: "#DDDDDD" },
    stepText: { fontSize: 11, color: "#999", textAlign: "center", marginTop: 10 },
    label: { fontSize: 14, color: "#9A9A9A", marginBottom: 7, marginTop: 12, fontWeight: "500" },
    input: { height: 50, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, fontSize: 15, marginBottom: 10 },
    inputBox: { height: 50, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
    inputText: { fontSize: 15, color: "#111", flex: 1 },
    row: { flexDirection: "row", gap: 12, marginBottom: 10 },
    yesNoBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1, borderColor: "#ECECEC", backgroundColor: "#fff", justifyContent: "center", alignItems: "center" },
    activeYesNo: { backgroundColor: "#59B96A", borderColor: "#59B96A" },
    yesNoText: { fontSize: 14, color: "#333" },
    activeYesNoText: { color: "#fff" },
    textArea: { minHeight: 80, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: "#ECECEC", padding: 12, textAlignVertical: "top", marginBottom: 10 },
    errorText: { color: "#ff4444", fontSize: 12, marginBottom: 8 },
    saveBtn: { marginTop: 30, height: 52, borderRadius: 12, backgroundColor: "#59B96A", justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 6 },
    saveText: { color: "#fff", fontSize: 15, fontWeight: "700" },
});