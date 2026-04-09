import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  workouts: router({
    getSessions: protectedProcedure.query(({ ctx }) =>
      db.getUserWorkoutSessions(ctx.user.id)
    ),

    getSessionsByDay: protectedProcedure
      .input(z.object({ dayName: z.string() }))
      .query(({ ctx, input }) =>
        db.getWorkoutSessionsByDay(ctx.user.id, input.dayName)
      ),

    createSession: protectedProcedure
      .input(
        z.object({
          programId: z.string(),
          dayName: z.string(),
          date: z.string(),
        })
      )
      .mutation(({ ctx, input }) =>
        db.createWorkoutSession(ctx.user.id, input)
      ),

    updateSession: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          completed: z.number().optional(),
        })
      )
      .mutation(({ input }) =>
        db.updateWorkoutSession(input.sessionId, {
          completed: input.completed,
        })
      ),

    createExercise: protectedProcedure
      .input(
        z.object({
          sessionId: z.number(),
          exerciseName: z.string(),
        })
      )
      .mutation(({ input }) =>
        db.createLoggedExercise(input.sessionId, input.exerciseName)
      ),

    getExercises: protectedProcedure
      .input(z.object({ sessionId: z.number() }))
      .query(({ input }) => db.getSessionExercises(input.sessionId)),

    createSet: protectedProcedure
      .input(
        z.object({
          exerciseId: z.number(),
          setNumber: z.number(),
          reps: z.number(),
          weight: z.string(),
          unit: z.enum(["lbs", "kg"]),
          effort: z.enum(["Easy", "Medium", "Hard", "Max Effort", "Failed"]),
          notes: z.string().optional(),
        })
      )
      .mutation(({ input }) => db.createLoggedSet(input)),

    getSets: protectedProcedure
      .input(z.object({ exerciseId: z.number() }))
      .query(({ input }) => db.getExerciseSets(input.exerciseId)),
  }),
});

export type AppRouter = typeof appRouter;
