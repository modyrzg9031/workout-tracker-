import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AppState, WorkoutSession, WeightUnit, ExerciseVariationSelection } from "./types";
import workoutData from "./workout-data.json";

interface WorkoutContextType {
  state: AppState;
  setActiveProgram: (program: "3-day" | "4-day") => Promise<void>;
  setWeightUnit: (unit: WeightUnit) => Promise<void>;
  saveSession: (session: WorkoutSession) => Promise<void>;
  getSessionsByDay: (dayName: string) => WorkoutSession[];
  getLastSessionForDay: (dayName: string) => WorkoutSession | undefined;
  setExerciseVariation: (exerciseName: string, variation: string) => Promise<void>;
  getNextWorkoutDay: () => string;
  updateLastCompletedDay: (dayName: string) => Promise<void>;
}

const WorkoutContext = createContext<WorkoutContextType | undefined>(undefined);

const STORAGE_KEY = "workout_app_state";

const defaultState: AppState = {
  activeProgram: "3-day",
  weightUnit: "kg",
  sessions: [],
  exerciseVariations: {},
  lastCompletedDay: undefined,
};

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoading, setIsLoading] = useState(true);

  // Load state from AsyncStorage on mount
  useEffect(() => {
    const loadState = async () => {
      try {
        const savedState = await AsyncStorage.getItem(STORAGE_KEY);
        if (savedState) {
          setState(JSON.parse(savedState));
        }
      } catch (error) {
        console.error("Failed to load workout state:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadState();
  }, []);

  // Save state to AsyncStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      const saveState = async () => {
        try {
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (error) {
          console.error("Failed to save workout state:", error);
        }
      };

      saveState();
    }
  }, [state, isLoading]);

  const setActiveProgram = async (program: "3-day" | "4-day") => {
    setState((prev) => ({ ...prev, activeProgram: program }));
  };

  const setWeightUnit = async (unit: WeightUnit) => {
    setState((prev) => ({ ...prev, weightUnit: unit }));
  };

  const saveSession = async (session: WorkoutSession) => {
    setState((prev) => {
      const existingIndex = prev.sessions.findIndex((s) => s.id === session.id);
      if (existingIndex >= 0) {
        const updated = [...prev.sessions];
        updated[existingIndex] = session;
        return { ...prev, sessions: updated };
      }
      return { ...prev, sessions: [...prev.sessions, session] };
    });
  };

  const getSessionsByDay = (dayName: string): WorkoutSession[] => {
    return state.sessions.filter((s) => s.dayName === dayName);
  };

  const getLastSessionForDay = (dayName: string): WorkoutSession | undefined => {
    const sessions = getSessionsByDay(dayName);
    if (sessions.length === 0) return undefined;
    return sessions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )[0];
  };

  const setExerciseVariation = async (exerciseName: string, variation: string) => {
    setState((prev) => ({
      ...prev,
      exerciseVariations: {
        ...prev.exerciseVariations,
        [exerciseName]: variation,
      },
    }));
  };

  const getNextWorkoutDay = (): string => {
    const program = state.activeProgram;
    const days = program === "3-day"
      ? ["Full Body A", "Full Body B", "Full Body C"]
      : ["Upper 1", "Lower 1 (Quad Focus)", "Upper 2", "Lower 2 (Glute Focus)"];

    if (!state.lastCompletedDay) {
      return days[0];
    }

    const currentIndex = days.indexOf(state.lastCompletedDay);
    if (currentIndex === -1) {
      return days[0];
    }

    return days[(currentIndex + 1) % days.length];
  };

  const updateLastCompletedDay = async (dayName: string) => {
    setState((prev) => ({
      ...prev,
      lastCompletedDay: dayName,
    }));
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <WorkoutContext.Provider
      value={{
        state,
        setActiveProgram,
        setWeightUnit,
        saveSession,
        getSessionsByDay,
        getLastSessionForDay,
        setExerciseVariation,
        getNextWorkoutDay,
        updateLastCompletedDay,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout() {
  const context = useContext(WorkoutContext);
  if (!context) {
    throw new Error("useWorkout must be used within WorkoutProvider");
  }
  return context;
}

export { workoutData };
