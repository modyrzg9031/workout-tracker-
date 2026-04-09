import { ScrollView, Text, View, TouchableOpacity, Alert } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useWorkout, workoutData } from "@/lib/workout-context";
import { useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useEffect, useState } from "react";

export default function HomeScreen() {
  const { state, setActiveProgram, getNextWorkoutDay } = useWorkout();
  const router = useRouter();
  const colors = useColors();
  const [programDays, setProgramDays] = useState<any[]>([]);
  const [nextDay, setNextDay] = useState<string>("");

  useEffect(() => {
    const program = workoutData.programs.find((p) => p.id === state.activeProgram);
    if (program) setProgramDays(program.days);
    setNextDay(getNextWorkoutDay());
  }, [state.activeProgram, state.lastCompletedDay]);

  const handleProgramSwitch = (programId: "3-day" | "4-day") => {
    if (programId === state.activeProgram) return;
    Alert.alert(
      "Switch Program",
      `Switch to ${programId === "3-day" ? "3-Day Full Body" : "4-Day Upper/Lower"}?`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Switch", onPress: () => setActiveProgram(programId) },
      ]
    );
  };

  const handleStartWorkout = (dayName: string) => {
    router.push({ pathname: "/workout-session", params: { dayName } });
  };

  const completedCount = state.sessions.filter((s) => s.completed).length;

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-1 pt-2">
            <Text className="text-4xl font-bold text-foreground">Workouts</Text>
            <Text className="text-base text-muted">
              {completedCount} sessions completed
            </Text>
          </View>

          {/* Next Workout CTA */}
          {nextDay && (
            <TouchableOpacity
              onPress={() => handleStartWorkout(nextDay)}
              style={{ backgroundColor: colors.primary, borderRadius: 16, padding: 20 }}
              activeOpacity={0.85}
            >
              <Text style={{ color: colors.background, fontSize: 12, fontWeight: "600", opacity: 0.8, marginBottom: 4 }}>
                NEXT UP
              </Text>
              <Text style={{ color: colors.background, fontSize: 26, fontWeight: "800" }}>
                {nextDay}
              </Text>
              <Text style={{ color: colors.background, fontSize: 13, opacity: 0.75, marginTop: 8 }}>
                Tap to start →
              </Text>
            </TouchableOpacity>
          )}

          {/* Program Toggle */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Program</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["3-day", "4-day"] as const).map((id) => {
                const isActive = state.activeProgram === id;
                const label = id === "3-day" ? "3-Day Full Body" : "4-Day Upper/Lower";
                return (
                  <TouchableOpacity
                    key={id}
                    onPress={() => handleProgramSwitch(id)}
                    style={{
                      flex: 1,
                      backgroundColor: isActive ? colors.primary : colors.surface,
                      borderColor: isActive ? colors.primary : colors.border,
                      borderWidth: 1,
                      borderRadius: 12,
                      padding: 14,
                      alignItems: "center",
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontWeight: "700", fontSize: 13, color: isActive ? colors.background : colors.foreground, textAlign: "center" }}>
                      {label}
                    </Text>
                    {isActive && (
                      <Text style={{ color: colors.background, fontSize: 11, marginTop: 2, opacity: 0.8 }}>Active ✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Days */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">All Days</Text>
            <View className="gap-2">
              {programDays.map((day, index) => {
                const supersets = [...new Set(day.exercises.filter((e: any) => e.superset).map((e: any) => e.superset))];
                const regularCount = day.exercises.filter((e: any) => !e.superset).length;
                const summary = [
                  regularCount > 0 ? `${regularCount} exercises` : null,
                  supersets.length > 0 ? `${supersets.length} superset${supersets.length > 1 ? "s" : ""}` : null,
                ].filter(Boolean).join(" + ");

                return (
                  <TouchableOpacity
                    key={index}
                    onPress={() => handleStartWorkout(day.name)}
                    style={{
                      backgroundColor: colors.surface,
                      borderColor: day.name === nextDay ? colors.primary : colors.border,
                      borderWidth: day.name === nextDay ? 2 : 1,
                      borderRadius: 12,
                      padding: 16,
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 16, fontWeight: "700", color: colors.foreground }}>{day.name}</Text>
                        <Text style={{ fontSize: 13, color: colors.muted, marginTop: 3 }}>{summary}</Text>
                      </View>
                      {day.name === nextDay && (
                        <View style={{ backgroundColor: colors.primary, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4 }}>
                          <Text style={{ color: colors.background, fontSize: 11, fontWeight: "700" }}>NEXT</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
