import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useWorkout } from "@/lib/workout-context";
import { useColors } from "@/hooks/use-colors";

export default function HistoryScreen() {
  const { state } = useWorkout();
  const colors = useColors();

  const sessions = [...state.sessions]
    .filter((s) => s.completed)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

  // Simple streak calculation
  const streak = (() => {
    if (sessions.length === 0) return 0;
    let count = 0;
    let prev = new Date();
    prev.setHours(0, 0, 0, 0);
    for (const s of sessions) {
      const d = new Date(s.date);
      d.setHours(0, 0, 0, 0);
      const diff = Math.floor((prev.getTime() - d.getTime()) / 86400000);
      if (diff <= 2) { count++; prev = d; } else break;
    }
    return count;
  })();

  // Day frequency map
  const dayCount: Record<string, number> = {};
  sessions.forEach((s) => { dayCount[s.dayName] = (dayCount[s.dayName] || 0) + 1; });
  const topDay = Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0];

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 32 }}>
        <View className="gap-6">
          {/* Header */}
          <View className="gap-1 pt-2">
            <Text className="text-4xl font-bold text-foreground">History</Text>
            <Text className="text-base text-muted">Your workout log</Text>
          </View>

          {/* Stats row */}
          <View style={{ flexDirection: "row", gap: 10 }}>
            <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16 }}>
              <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>TOTAL</Text>
              <Text style={{ fontSize: 34, fontWeight: "800", color: colors.primary }}>{sessions.length}</Text>
              <Text style={{ fontSize: 12, color: colors.muted }}>sessions</Text>
            </View>
            <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16 }}>
              <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>STREAK</Text>
              <Text style={{ fontSize: 34, fontWeight: "800", color: colors.primary }}>{streak}</Text>
              <Text style={{ fontSize: 12, color: colors.muted }}>days</Text>
            </View>
            {topDay && (
              <View style={{ flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16 }}>
                <Text style={{ fontSize: 12, color: colors.muted, fontWeight: "600" }}>FAVOURITE</Text>
                <Text style={{ fontSize: 14, fontWeight: "800", color: colors.primary, marginTop: 4 }} numberOfLines={2}>{topDay[0]}</Text>
                <Text style={{ fontSize: 12, color: colors.muted }}>{topDay[1]}×</Text>
              </View>
            )}
          </View>

          {/* Session list */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">Sessions</Text>
            {sessions.length === 0 ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: 14, padding: 32, alignItems: "center" }}>
                <Text style={{ fontSize: 32, marginBottom: 12 }}>🏋️</Text>
                <Text style={{ color: colors.foreground, fontWeight: "700", fontSize: 16, marginBottom: 6 }}>No sessions yet</Text>
                <Text style={{ color: colors.muted, textAlign: "center", fontSize: 14 }}>Complete your first workout to see your history here.</Text>
              </View>
            ) : (
              sessions.map((s, i) => (
                <View
                  key={i}
                  style={{
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderWidth: 1,
                    borderRadius: 12,
                    padding: 16,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "700", fontSize: 15, color: colors.foreground }}>{s.dayName}</Text>
                    <Text style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>{formatDate(s.date)}</Text>
                  </View>
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.success, alignItems: "center", justifyContent: "center" }}>
                    <Text style={{ color: "#fff", fontWeight: "800" }}>✓</Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
