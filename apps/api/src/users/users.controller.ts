import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type CurrentUserPayload } from '../auth/current-user.decorator';
import { PrismaService } from '../prisma/prisma.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Devuelve los users del workspace actual.
   * Sprint 0: solo lectura para verificar el flow auth → DB.
   * En Sprint 1 agregamos invites y CRUD.
   */
  @Get()
  async listWorkspaceUsers(@CurrentUser() user: CurrentUserPayload) {
    return this.prisma.user.findMany({
      where: { workspaceId: user.workspaceId },
      select: { id: true, email: true, name: true, role: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
  }
}
