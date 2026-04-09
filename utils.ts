import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Workout sessions table - stores completed workout sessions
 */
export const workoutSessions = mysqlTable("workoutSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  programId: varchar("programId", { length: 64 }).notNull(), // "3-day" or "4-day"
  dayName: varchar("dayName", { length: 255 }).notNull(),
  date: varchar("date", { length: 10 }).notNull(), // ISO date string
  completed: int("completed").default(0).notNull(), // 0 or 1 for boolean
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type InsertWorkoutSession = typeof workoutSessions.$inferInsert;

/**
 * Logged exercises table - stores exercise data for each session
 */
export const loggedExercises = mysqlTable("loggedExercises", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  exerciseName: varchar("exerciseName", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LoggedExercise = typeof loggedExercises.$inferSelect;
export type InsertLoggedExercise = typeof loggedExercises.$inferInsert;

/**
 * Logged sets table - stores individual set data (reps, weight, effort, notes)
 */
export const loggedSets = mysqlTable("loggedSets", {
  id: int("id").autoincrement().primaryKey(),
  exerciseId: int("exerciseId").notNull(),
  setNumber: int("setNumber").notNull(),
  reps: int("reps").notNull(),
  weight: text("weight").notNull(), // Store as text to support decimals
  unit: varchar("unit", { length: 10 }).notNull(), // "lbs" or "kg"
  effort: varchar("effort", { length: 50 }).notNull(), // "Easy", "Medium", "Hard", "Max Effort", "Failed"
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LoggedSet = typeof loggedSets.$inferSelect;
export type InsertLoggedSet = typeof loggedSets.$inferInsert;
