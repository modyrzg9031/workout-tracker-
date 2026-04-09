import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { useWorkout, workoutData } from "@/lib/workout-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useColors } from "@/hooks/use-colors";
import { useEffect, useState } from "react";
import { Exercise, EffortLevel } from "@/lib/types";
import exerciseAlternatives from "@/lib/exercise-alternatives.json";

const EFFORT_LEVELS: { label: EffortLevel; emoji: string; color: string }[] = [
  { label: "Easy", emoji: "😌", color: "#22c55e" },
  { label: "Medium", emoji: "💪", color: "#3b82f6" },
  { label: "Hard", emoji: "🔥", color: "#f97316" },
  { label: "Very Hard", emoji: "😤", color: "#ef4444" },
  { label: "Max", emoji: "💀", color: "#7c3aed" },
];

interface SetLog {
  reps: string;
  weight: string;
  effort: EffortLevel;
  notes: string;
}

export default function ExerciseDetailScreen() {
  const { state, getLastSessionForDay, setExerciseVariation, saveSession } = useWorkout();
  const { dayName, exerciseName } = useLocalSearchParams<{ dayName: string; exerciseName: string }>();
  const router = useRouter();
  const colors = useColors();
  const [exercise, setExercise] = useState<Exercise | null>(null);
  const [setLogs, setSetLogs] = useState<SetLog[]>([]);
  const [currentSetIndex, setCurrentSetIndex] = useState(0);
  const [selectedVariation, setSelectedVariation] = useState<string>(exerciseName || "");
  const [showVariationPicker, setShowVariationPicker] = useState(false);

  const alternatives: string[] = (exerciseAlternatives as Record<string, string[]>)[exerciseName || ""] || [];

  useEffect(() => {
    const program = workoutData.programs.find((p) => p.id === state.activeProgram);
    if (!program) return;
    const day = program.days.find((d) => d.name === dayName);
    if (!day) return;
    const ex = day.exercises.find((e) => e.name === exerciseName);
    if (!ex) return;

    setExercise(ex);

    const savedVariation = state.exerciseVariations[exerciseName || ""];
    if (savedVariation) setSelectedVariation(savedVariation);

    // Pre-fill from last session
    const lastSession = getLastSessionForDay(dayName || "");
    const lastExercise = lastSession?.exercises.find((e) => e.exerciseName === exerciseName);

    const logs: SetLog[] = ex.sets.map((_, i) => ({
      reps: lastExercise?.sets[i]?.reps?.toString() || "",
      weight: lastExercise?.sets[i]?.weight?.toString() || "",
      effort: (lastExercise?.sets[i]?.effort as EffortLevel) || "Medium",
      notes: lastExercise?.sets[i]?.notes || "",
    }));
    setSetLogs(logs);
  }, [state.activeProgram, dayName, exerciseName]);

  const updateLog = (field: keyof SetLog, value: string) => {
    const updated = [...setLogs];
    updated[currentSetIndex] = { ...updated[currentSetIndex], [field]: value };
    setSetLogs(updated);
  };

  const handleNext = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (currentSetIndex < (exercise?.sets.length || 0) - 1) {
      setCurrentSetIndex(currentSetIndex + 1);
    } else {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.back();
    }
  };

  const handleSelectVariation = async (v: string) => {
    setSelectedVariation(v);
    await setExerciseVariation(exerciseName || "", v);
    setShowVariationPicker(false);
  };

  if (!exercise) {
    return (
      <ScreenContainer className="items-center justify-center p-4">
        <Text className="text-lg text-muted">Exercise not found</Text>
      </ScreenContainer>
    );
  }

  const currentSet = exercise.sets[currentSetIndex];
  const currentLog = setLogs[currentSetIndex] || { reps: "", weight: "", effort: "Medium" as EffortLevel, notes: "" };
  const currentEffort = EFFORT_LEVELS.find((e) => e.label === currentLog.effort);

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}>
        <View className="gap-5">
          {/* Header */}
          <View className="gap-2 pt-1">
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: "600" }}>← Back</Text>
            </TouchableOpacity>
            {exercise.superset && (
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 4 }}>
                <View style={{ backgroundColor: colors.primary, borderRadius: 5, paddingHorizontal: 7, paddingVertical: 3 }}>
                  <Text style={{ color: colors.background, fontSize: 10, fontWeight: "800" }}>SUPERSET {exercise.supersetLabel}</Text>
                </View>
              </View>
            )}
            <Text style={{ fontSize: 26, fontWeight: "800", color: colors.foreground, marginTop: 2 }} numberOfLines={2}>
              {exerciseName}
            </Text>
          </View>

          {/* Variation Selector */}
          {alternatives.length > 0 && (
            <View className="gap-2">
              <Text style={{ fontSize: 13, fontWeight: "600", color: colors.muted }}>EXERCISE VARIATION</Text>
              <TouchableOpacity
                onPress={() => setShowVariationPicker(!showVariationPicker)}
                style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 10, padding: 13, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}
              >
                <Text style={{ color: colors.foreground, fontWeight: "600", flex: 1 }}>{selectedVariation}</Text>
                <Text style={{ color: colors.muted }}>{showVariationPicker ? "▲" : "▼"}</Text>
              </TouchableOpacity>
              {showVariationPicker && (
                <View style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 10, overflow: "hidden" }}>
                  {[exerciseName || "", ...alternatives].map((alt, i) => (
                    <TouchableOpacity
                      key={i}
                      onPress={() => handleSelectVariation(alt)}
                      style={{
                        padding: 13,
                        borderTopWidth: i > 0 ? 1 : 0,
                        borderColor: colors.border,
                        backgroundColor: selectedVariation === alt ? colors.primary + "22" : "transparent",
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <Text style={{ color: selectedVariation === alt ? colors.primary : colors.foreground, fontWeight: selectedVariation === alt ? "700" : "400" }}>{alt}</Text>
                      {selectedVariation === alt && <Text style={{ color: colors.primary, fontWeight: "800" }}>✓</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Set progress indicator */}
          <View style={{ flexDirection: "row", gap: 6 }}>
            {exercise.sets.map((_, i) => (
              <TouchableOpacity
                key={i}
                onPress={() => setCurrentSetIndex(i)}
                style={{
                  flex: 1,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: i < currentSetIndex ? colors.success : i === currentSetIndex ? colors.primary : colors.border,
                }}
              />
            ))}
          </View>

          {/* Current set card */}
          <View style={{ backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 16, padding: 20 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <View>
                <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>SET</Text>
                <Text style={{ fontSize: 32, fontWeight: "800", color: colors.foreground }}>{currentSetIndex + 1} / {exercise.sets.length}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>TARGET</Text>
                <Text style={{ fontSize: 28, fontWeight: "800", color: colors.primary }}>{currentSet.targetReps}</Text>
              </View>
            </View>

            {/* Reps + Weight row */}
            <View style={{ flexDirection: "row", gap: 12, marginBottom: 16 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: colors.muted, marginBottom: 6 }}>REPS</Text>
                <TextInput
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  value={currentLog.reps}
                  onChangeText={(t) => updateLog("reps", t)}
                  keyboardType="number-pad"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 14,
                    color: colors.foreground,
                    fontSize: 22,
                    fontWeight: "700",
                    textAlign: "center",
                  }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 12, fontWeight: "600", color: colors.muted, marginBottom: 6 }}>WEIGHT (kg)</Text>
                <TextInput
                  placeholder="0"
                  placeholderTextColor={colors.muted}
                  value={currentLog.weight}
                  onChangeText={(t) => updateLog("weight", t)}
                  keyboardType="decimal-pad"
                  style={{
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: 10,
                    padding: 14,
                    color: colors.foreground,
                    fontSize: 22,
                    fontWeight: "700",
                    textAlign: "center",
                  }}
                />
              </View>
            </View>

            {/* Effort */}
            <Text style={{ fontSize: 12, fontWeight: "600", color: colors.muted, marginBottom: 8 }}>EFFORT</Text>
            <View style={{ flexDirection: "row", gap: 6 }}>
              {EFFORT_LEVELS.map((e) => {
                const selected = currentLog.effort === e.label;
                return (
                  <TouchableOpacity
                    key={e.label}
                    onPress={() => updateLog("effort", e.label)}
                    style={{
                      flex: 1,
                      backgroundColor: selected ? e.color : colors.surface,
                      borderColor: selected ? e.color : colors.border,
                      borderWidth: 1.5,
                      borderRadius: 10,
                      paddingVertical: 10,
                      alignItems: "center",
                    }}
                    activeOpacity={0.7}
                  >
                    <Text style={{ fontSize: 16 }}>{e.emoji}</Text>
                    <Text style={{ fontSize: 9, fontWeight: "700", color: selected ? "#fff" : colors.muted, marginTop: 3, textAlign: "center" }}>
                      {e.label.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Notes */}
          <View>
            <Text style={{ fontSize: 12, fontWeight: "600", color: colors.muted, marginBottom: 6 }}>NOTES (optional)</Text>
            <TextInput
              placeholder="Form cues, equipment, how it felt..."
              placeholderTextColor={colors.muted}
              value={currentLog.notes}
              onChangeText={(t) => updateLog("notes", t)}
              multiline
              numberOfLines={3}
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 10,
                padding: 13,
                color: colors.foreground,
                fontSize: 14,
                textAlignVertical: "top",
                minHeight: 80,
              }}
            />
          </View>

          {/* Nav buttons */}
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={() => setCurrentSetIndex(Math.max(0, currentSetIndex - 1))}
              disabled={currentSetIndex === 0}
              style={{
                flex: 1,
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderWidth: 1,
                borderRadius: 12,
                padding: 16,
                opacity: currentSetIndex === 0 ? 0.4 : 1,
              }}
              activeOpacity={0.7}
            >
              <Text style={{ textAlign: "center", fontWeight: "700", color: colors.foreground }}>← Prev</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleNext}
              style={{ flex: 2, backgroundColor: colors.primary, borderRadius: 12, padding: 16 }}
              activeOpacity={0.85}
            >
              <Text style={{ textAlign: "center", fontWeight: "800", color: colors.background, fontSize: 15 }}>
                {currentSetIndex === exercise.sets.length - 1 ? "Done ✓" : "Next Set →"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
