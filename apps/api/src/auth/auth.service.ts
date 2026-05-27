import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, verify, Algorithm } from '@node-rs/argon2';
import type { JwtPayload, LoginInput, SignupInput } from '@leia/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(input: LoginInput) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const ok = await verify(user.passwordHash, input.password);
    if (!ok) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return this.issueToken(user.id, user.email, user.workspaceId, user.role);
  }

  async signup(input: SignupInput) {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw new ConflictException('Ya existe un usuario con ese email');
    }

    const passwordHash = await hash(input.password, {
      algorithm: Algorithm.Argon2id,
      memoryCost: 2 ** 16,
      timeCost: 3,
      parallelism: 1,
    });

    const workspace = await this.prisma.workspace.create({
      data: { name: input.workspaceName, plan: 'FREE' },
    });

    const user = await this.prisma.user.create({
      data: {
        email: input.email,
        name: input.name,
        passwordHash,
        role: 'ADMIN',
        workspaceId: workspace.id,
      },
    });

    return this.issueToken(user.id, user.email, user.workspaceId, user.role);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { workspace: true },
    });
    if (!user) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      workspace: {
        id: user.workspace.id,
        name: user.workspace.name,
        plan: user.workspace.plan,
      },
    };
  }

  private async issueToken(
    userId: string,
    email: string,
    workspaceId: string,
    role: 'ADMIN' | 'MEMBER' | 'VIEWER',
  ) {
    const payload: JwtPayload = {
      sub: userId,
      email,
      workspaceId,
      role: role.toLowerCase() as JwtPayload['role'],
    };
    const accessToken = await this.jwt.signAsync(payload);
    return { accessToken, user: { id: userId, email, workspaceId } };
  }
}
