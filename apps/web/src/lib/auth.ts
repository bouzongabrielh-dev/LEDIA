import NextAuth, { type DefaultSession } from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import { PrismaAdapter } from '@auth/prisma-adapter';
import { verify } from '@node-rs/argon2';
import { prisma } from '@leia/database';
import { loginInputSchema, type JwtPayload, type UserRole } from '@leia/shared';

// Extensión de tipos para que el `session.user` tenga workspaceId + role
declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      workspaceId: string;
      role: UserRole;
    } & DefaultSession['user'];
    accessToken?: string;
  }

  interface User {
    workspaceId: string;
    role: UserRole;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    sub?: string;
    email?: string;
    workspaceId?: string;
    role?: UserRole;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma) as never,
  session: { strategy: 'jwt' },
  secret: process.env.AUTH_SECRET,
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const parsed = loginInputSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
        });
        if (!user || !user.passwordHash) return null;

        const ok = await verify(user.passwordHash, parsed.data.password);
        if (!ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name ?? undefined,
          workspaceId: user.workspaceId,
          role: user.role.toLowerCase() as UserRole,
        };
      },
    }),
    // OAuth providers se agregan en Sprint 3 (Google, Microsoft, etc.)
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email ?? undefined;
        token.workspaceId = user.workspaceId;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token.sub) {
        session.user.id = token.sub;
        session.user.workspaceId = token.workspaceId ?? '';
        session.user.role = (token.role ?? 'member') as UserRole;
      }
      return session;
    },
  },
});

/**
 * Helper para construir el JWT que se manda al API (NestJS).
 * Auth.js firma su propia sesión con AUTH_SECRET; el API valida con JWT_SECRET.
 * Como son el mismo valor, los tokens son intercambiables sin trabajo extra.
 */
export function buildApiPayload(
  userId: string,
  email: string,
  workspaceId: string,
  role: UserRole,
): JwtPayload {
  return { sub: userId, email, workspaceId, role };
}
