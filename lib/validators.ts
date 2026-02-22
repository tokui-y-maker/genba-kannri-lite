import { z } from "zod";

export const projectSchema = z.object({
  customerId: z.string().min(1),
  name: z.string().min(1),
  address: z.string().optional(),
  status: z.enum(["PLANNED", "IN_PROGRESS", "COMPLETED", "ON_HOLD"]),
  plannedCompletionDate: z.string().optional(),
  completedDate: z.string().optional(),
  revenue: z.coerce.number().optional()
});

export const scheduleSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1),
  startAt: z.string().min(1),
  endAt: z.string().min(1),
  address: z.string().optional(),
  isConfirmed: z.coerce.boolean().optional()
});

export const reportSchema = z.object({
  projectId: z.string().min(1),
  workDate: z.string().min(1),
  workContent: z.string().min(1),
  breakMinutes: z.coerce.number().multipleOf(5),
  startTime: z.string().optional(),
  endTime: z.string().optional()
});
