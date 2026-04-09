import { ScrollView, Text, View, TouchableOpacity, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useWorkout } from "@/lib/workout-context";
import { useColors } from "@/hooks/use-colors";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SettingsScreen() {
  const { state, setWeightUnit } = useWorkout();
  const colors = useColors();

  const handleClearData = () => {
    Alert.alert(
      "Clear All Data",
      "This deletes all workout history and cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.clear();
            Alert.alert("Done", "All data has been cleared. Restart the app.");
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-1 pt-2">
            <Text className="text-4xl font-bold text-foreground">Settings</Text>
            <Text className="text-base text-muted">Preferences & data</Text>
          </View>

          {/* Weight Unit */}
          <View className="gap-3">
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>WEIGHT UNIT</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["kg", "lbs"] as const).map((unit) => {
                const active = state.weightUnit === unit;
                return (
                  <TouchableOpacity
                    key={unit}
                    onPress={() => setWeightUnit(unit)}
                    style={{
                      flex: 1,
                      backgroundColor: active ? colors.primary : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 16,
                      alignItems: "center",
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontWeight: "800", fontSize: 18, color: active ? colors.background : colors.foreground }}>{unit}</Text>
                    <Text style={{ fontSize: 12, color: active ? colors.background : colors.muted, opacity: 0.8, marginTop: 2 }}>
                      {unit === "kg" ? "Kilograms" : "Pounds"}
                    </Text>
                    {active && <Text style={{ color: colors.background, fontSize: 12, marginTop: 4, fontWeight: "700" }}>Active ✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Active Program */}
          <View className="gap-3">
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>CURRENT PROGRAM</Text>
            <View style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16 }}>
              <Text style={{ fontWeight: "700", fontSize: 16, color: colors.foreground }}>
                {state.activeProgram === "3-day" ? "3-Day Full Body" : "4-Day Upper/Lower"}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 13, marginTop: 3 }}>Switch programs from the Workouts tab</Text>
            </View>
          </View>

          {/* Stats summary */}
          <View className="gap-3">
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>DATA SUMMARY</Text>
            <View style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 12, padding: 16, gap: 10 }}>
              {[
                { label: "Total Sessions", value: state.sessions.filter((s) => s.completed).length },
                { label: "Last Completed", value: state.lastCompletedDay || "—" },
              ].map((row, i) => (
                <View key={i} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ color: colors.muted, fontSize: 14 }}>{row.label}</Text>
                  <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 14 }}>{row.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Danger zone */}
          <View className="gap-3">
            <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>DANGER ZONE</Text>
            <TouchableOpacity
              onPress={handleClearData}
              style={{ backgroundColor: "#ef444422", borderColor: "#ef4444", borderWidth: 1, borderRadius: 12, padding: 16, alignItems: "center" }}
              activeOpacity={0.8}
            >
              <Text style={{ color: "#ef4444", fontWeight: "700", fontSize: 15 }}>Clear All Data</Text>
            </TouchableOpacity>
          </View>

          {/* App info */}
          <View style={{ backgroundColor: colors.surface, borderRadius: 12, padding: 16, alignItems: "center" }}>
            <Text style={{ color: colors.muted, fontSize: 13 }}>Workout Tracker v1.0</Text>
            <Text style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>Built on your Excel programs</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
