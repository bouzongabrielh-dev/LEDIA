// Tipos derivados de los enums del schema + helpers de dominio.
// Mantener en sincronía con prisma/schema.prisma.

export const LEAD_STAGES = [
  'discovered',
  'qualified',
  'contacted',
  'meeting',
  'proposal',
  'won',
  'lost',
] as const;
export type LeadStage = (typeof LEAD_STAGES)[number];

export const MISSION_STATUSES = ['draft', 'active', 'paused'] as const;
export type MissionStatus = (typeof MISSION_STATUSES)[number];

export const SIGNAL_TYPES = [
  'funding',
  'hire',
  'news',
  'borme_act',
  'tech_change',
  'open_role',
] as const;
export type SignalType = (typeof SIGNAL_TYPES)[number];

export const ACTIVITY_TYPES = [
  'email_sent',
  'email_opened',
  'call',
  'meeting',
  'note',
  'ai_action',
  'stage_change',
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const USER_ROLES = ['admin', 'member', 'viewer'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const PLANS = ['free', 'growth', 'scale'] as const;
export type Plan = (typeof PLANS)[number];

// JWT payload — viaja entre Auth.js (web) y NestJS (api)
export interface JwtPayload {
  sub: string; // user id
  email: string;
  workspaceId: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// ICP — forma del JSON dentro de Mission.icp
export interface IcpDefinition {
  product: string;
  problem: string;
  industry: string[];
  size: string; // ej. "10-50 empleados"
  geo: string[];
  decider: string; // título o función del decisor
}
