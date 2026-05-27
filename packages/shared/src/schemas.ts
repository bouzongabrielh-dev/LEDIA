import { z } from 'zod';
import {
  LEAD_STAGES,
  MISSION_STATUSES,
  SIGNAL_TYPES,
  ACTIVITY_TYPES,
  USER_ROLES,
  PLANS,
} from './types';

// ──────────────── Auth ────────────────

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});
export type LoginInput = z.infer<typeof loginInputSchema>;

export const signupInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(120),
  workspaceName: z.string().min(1).max(120),
});
export type SignupInput = z.infer<typeof signupInputSchema>;

// ──────────────── Mission / ICP ────────────────

export const icpSchema = z.object({
  product: z.string().min(1),
  problem: z.string().min(1),
  industry: z.array(z.string()).min(1),
  size: z.string().min(1),
  geo: z.array(z.string()).min(1),
  decider: z.string().min(1),
});
export type Icp = z.infer<typeof icpSchema>;

export const createMissionSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  icp: icpSchema,
});
export type CreateMissionInput = z.infer<typeof createMissionSchema>;

export const missionStatusSchema = z.enum(MISSION_STATUSES);

// ──────────────── Lead ────────────────

export const leadStageSchema = z.enum(LEAD_STAGES);

export const createLeadSchema = z.object({
  missionId: z.string().uuid().optional(),
  companyId: z.string().uuid().optional(),
  fullName: z.string().min(1).max(160),
  title: z.string().max(160).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(40).optional(),
  linkedin: z.string().url().optional(),
  source: z.string().max(80).optional(),
  tags: z.array(z.string()).default([]),
});
export type CreateLeadInput = z.infer<typeof createLeadSchema>;

export const updateLeadSchema = createLeadSchema.partial().extend({
  stage: leadStageSchema.optional(),
  assignedToId: z.string().uuid().nullable().optional(),
  score: z.number().int().min(0).max(100).optional(),
  valueEstimated: z.number().nonnegative().optional(),
});
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;

export const listLeadsQuerySchema = z.object({
  stage: leadStageSchema.optional(),
  scoreMin: z.coerce.number().int().min(0).max(100).optional(),
  assignedTo: z.string().uuid().optional(),
  q: z.string().max(160).optional(),
  page: z.coerce.number().int().positive().default(1),
  perPage: z.coerce.number().int().min(1).max(100).default(25),
});
export type ListLeadsQuery = z.infer<typeof listLeadsQuerySchema>;

// ──────────────── Signal ────────────────

export const signalTypeSchema = z.enum(SIGNAL_TYPES);

// ──────────────── Activity ────────────────

export const activityTypeSchema = z.enum(ACTIVITY_TYPES);

// ──────────────── Misc ────────────────

export const userRoleSchema = z.enum(USER_ROLES);
export const planSchema = z.enum(PLANS);
