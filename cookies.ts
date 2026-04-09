/**
 * Workout Tracker Data Types
 */

export type EffortLevel = "Easy" | "Medium" | "Hard" | "Very Hard" | "Max";
export type WeightUnit = "lbs" | "kg";

export interface Set {
  setNumber: number;
  targetReps: string;
}

export interface Exercise {
  name: string;
  sets: Set[];
  superset?: string;       // e.g. "A" or "B"
  supersetLabel?: string;  // e.g. "A1", "A2", "B1"
}

export interface WorkoutDay {
  name: string;
  exercises: Exercise[];
}

export interface WorkoutProgram {
  id: string;
  name: string;
  days: WorkoutDay[];
}

export interface WorkoutProgramsData {
  programs: WorkoutProgram[];
}

/**
 * Logged workout session data
 */

export interface LoggedSet {
  setNumber: number;
  reps: number;
  weight: number;
  unit: WeightUnit;
  effort: EffortLevel;
  notes: string;
}

export interface LoggedExercise {
  exerciseName: string;
  selectedVariation?: string; // Track which variation was selected
  sets: LoggedSet[];
}

export interface WorkoutSession {
  id: string;
  programId: string;
  dayName: string;
  date: string; // ISO date string
  exercises: LoggedExercise[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * App state
 */

export interface ExerciseVariationSelection {
  [exerciseName: string]: string; // Maps exercise name to selected variation
}

export interface AppState {
  activeProgram: "3-day" | "4-day";
  weightUnit: WeightUnit;
  sessions: WorkoutSession[];
  exerciseVariations: ExerciseVariationSelection; // Remember selected variations
  lastCompletedDay?: string; // Track last completed day for cycling
}
