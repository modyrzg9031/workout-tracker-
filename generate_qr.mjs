import exerciseAlternativesData from "@/lib/exercise-alternatives.json";

export function getAlternativesForExercise(exerciseName: string): string[] {
  return (exerciseAlternativesData as Record<string, string[]>)[exerciseName] || [];
}

export function useExerciseAlternatives(exerciseName: string): string[] {
  return getAlternativesForExercise(exerciseName);
}
