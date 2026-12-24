import {
  Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Req, Res, UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { Client, type ClientInfo } from './decorators/client-info.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public.decorator';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { VerifyEmailDto } from './dto/verify-email.dto';
import { OAuthLoginDto } from './dto/oauth-login.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RateLimit } from '../common/security/rate-limit.guard';
import { SetPasswordDto } from './dto/set-password.dto';
import { clearSessionCookies, cookieToken, isBrowser, setSessionCookies } from './session-cookies';
import type { JwtPayload } from './strategies/jwt.strategy';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  /** Trinh duyet nhan token qua cookie, khong nhan trong noi dung tra ve de script tren trang khong doc duoc */
  private async startSession<T extends { accessToken: string; refreshToken: string }>(
    req: Request,
    res: Response,
    session: Promise<T>,
  ) {
    const result = await session;
    if (!isBrowser(req)) return result;
    setSessionCookies(res, result);
    const { accessToken: _access, refreshToken: _refresh, ...rest } = result;
    return rest;
  }

  @Public()
  @RateLimit(20, 3600)
  @Post('register')
  register(
    @Body() dto: RegisterDto,
    @Client() client: ClientInfo,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.startSession(req, res, this.authService.register(dto, client));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @RateLimit(100, 900)
  @Post('login')
  login(
    @Body() dto: LoginDto,
    @Client() client: ClientInfo,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.startSession(req, res, this.authService.login(dto, client));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @RateLimit(60, 900)
  @Post('oauth')
  oauthLogin(
    @Body() dto: OAuthLoginDto,
    @Client() client: ClientInfo,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.startSession(req, res, this.authService.oauthLogin(dto, client));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(
    @Body() dto: RefreshTokenDto,
    @Client() client: ClientInfo,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    // Token gui trong body: Postman, va trinh duyet dang nhap tu truoc khi chuyen sang cookie.
    // Ben gui da tu giu token nen tra token moi lai cho ho cung khong lo them gi.
    if (dto.refreshToken) {
      const tokens = await this.authService.refresh(dto.refreshToken, client);
      if (isBrowser(req)) setSessionCookies(res, tokens);
      return tokens;
    }
    const token = cookieToken(req, 'refresh');
    if (!token) throw new UnauthorizedException('Chưa đăng nhập');
    return this.startSession(req, res, this.authService.refresh(token, client));
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @RateLimit(10, 3600)
  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @RateLimit(20, 3600)
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto);
  }

  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser() user: JwtPayload) {
    return this.authService.me(user.sub);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @RateLimit(20, 3600)
  @Post('change-password')
  async changePassword(
    @CurrentUser() user: JwtPayload,
    @Body() dto: ChangePasswordDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.changePassword(user.sub, dto);
    clearSessionCookies(res);
    return result;
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('set-password')
  setPassword(@CurrentUser() user: JwtPayload, @Body() dto: SetPasswordDto) {
    return this.authService.setPassword(user.sub, dto);
  }

  // Public: phien het han van phai xoa duoc cookie, trinh duyet khong tu xoa cookie HttpOnly
  @Public()
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('logout')
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    clearSessionCookies(res);
    const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? '')?.[1];
    return this.authService.logout(bearer ?? cookieToken(req, 'access'), cookieToken(req, 'refresh'));
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('logout-all')
  logoutAll(@CurrentUser() user: JwtPayload, @Res({ passthrough: true }) res: Response) {
    clearSessionCookies(res);
    return this.authService.logoutAll(user.sub);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('logout-others')
  logoutOthers(@CurrentUser() user: JwtPayload) {
    return this.authService.logoutOthers(user.sub, user.sid);
  }

  @ApiBearerAuth()
  @Get('sessions')
  getSessions(@CurrentUser() user: JwtPayload) {
    return this.authService.getSessions(user.sub, user.sid);
  }

  @ApiBearerAuth()
  @Delete('sessions/:id')
  revokeSession(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.authService.revokeSession(user.sub, id);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @RateLimit(10, 3600)
  @Post('email/send-verification')
  sendEmailVerification(@CurrentUser() user: JwtPayload) {
    return this.authService.sendEmailVerification(user.sub);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @RateLimit(10, 3600)
  @Post('email/resend-verification')
  resendEmailVerification(@CurrentUser() user: JwtPayload) {
    return this.authService.sendEmailVerification(user.sub);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @RateLimit(30, 3600)
  @Post('email/verify')
  verifyEmail(@Body() dto: VerifyEmailDto) {
    return this.authService.verifyEmail(dto.token);
  }
}
