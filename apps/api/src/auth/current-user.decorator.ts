import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@leia/shared';

export interface CurrentUserPayload {
  userId: string;
  email: string;
  workspaceId: string;
  role: UserRole;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): CurrentUserPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user as CurrentUserPayload;
  },
);
