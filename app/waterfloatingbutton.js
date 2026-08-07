import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, TouchableOpacity } from "react-native";

export default function WaterFloatingButton({ onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.fabContainer}
      onPress={onPress}
    >
      <LinearGradient
        colors={["#7BCB7A", "#F0A567"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <MaterialCommunityIcons
          name="water-outline"
          size={38}
          color="#fff"
        />
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  fabContainer: {
    position: "absolute",
    right: 20,
    bottom: 120, 
    zIndex: 999,
    elevation: 12,
  },

  gradient: {
    width: 60,
    height: 60,
    borderRadius: 39,
    justifyContent: "center",
    alignItems: "center",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 12,
  },
});