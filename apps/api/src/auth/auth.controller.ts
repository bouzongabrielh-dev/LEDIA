import { Body, Controller, Get, Post, UseGuards, UsePipes } from '@nestjs/common';
import { loginInputSchema, signupInputSchema, type LoginInput, type SignupInput } from '@leia/shared';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser, type CurrentUserPayload } from './current-user.decorator';
import { ZodValidationPipe } from './zod-validation.pipe';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @UsePipes(new ZodValidationPipe(loginInputSchema))
  login(@Body() body: LoginInput) {
    return this.authService.login(body);
  }

  @Post('signup')
  @UsePipes(new ZodValidationPipe(signupInputSchema))
  signup(@Body() body: SignupInput) {
    return this.authService.signup(body);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: CurrentUserPayload) {
    return this.authService.me(user.userId);
  }
}
