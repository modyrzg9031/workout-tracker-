import { eq, desc, and } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, workoutSessions, loggedExercises, loggedSets } from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Workout Sessions
 */

export async function createWorkoutSession(
  userId: number,
  data: {
    programId: string;
    dayName: string;
    date: string;
    completed?: number;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .insert(workoutSessions)
    .values({
      ...data,
      userId,
      completed: data.completed ?? 0,
    });

  return result[0]?.insertId || 0;
}

export async function getUserWorkoutSessions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(workoutSessions)
    .where(eq(workoutSessions.userId, userId))
    .orderBy(desc(workoutSessions.date));
}

export async function getWorkoutSessionsByDay(userId: number, dayName: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(workoutSessions)
    .where(
      and(
        eq(workoutSessions.userId, userId),
        eq(workoutSessions.dayName, dayName)
      )
    )
    .orderBy(desc(workoutSessions.date));
}

export async function updateWorkoutSession(
  sessionId: number,
  data: Partial<any>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(workoutSessions)
    .set(data)
    .where(eq(workoutSessions.id, sessionId));
}

/**
 * Logged Exercises
 */

export async function createLoggedExercise(
  sessionId: number,
  exerciseName: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(loggedExercises).values({
    sessionId,
    exerciseName,
  });

  return result[0]?.insertId || 0;
}

export async function getSessionExercises(sessionId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(loggedExercises)
    .where(eq(loggedExercises.sessionId, sessionId));
}

/**
 * Logged Sets
 */

export async function createLoggedSet(data: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(loggedSets).values(data);
  return result[0]?.insertId || 0;
}

export async function getExerciseSets(exerciseId: number) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(loggedSets)
    .where(eq(loggedSets.exerciseId, exerciseId))
    .orderBy(loggedSets.setNumber);
}

export async function updateLoggedSet(setId: number, data: Partial<any>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(loggedSets).set(data).where(eq(loggedSets.id, setId));
}


