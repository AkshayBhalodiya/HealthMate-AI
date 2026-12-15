import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { UserRole, UserStatus } from '@healthmate/shared';
import * as argon2 from 'argon2';
import { PatientsService } from '../patients/patients.service';
import { UsersService } from '../users/users.service';
import {
  ForgotPasswordDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
  ResetPasswordDto,
} from './dto/auth.dto';
import { JwtPayload } from './strategies/jwt.strategy';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: {
    id: string;
    fullName: string;
    email: string;
    role: UserRole;
    emailVerified: boolean;
  };
  tokens: AuthTokens;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly patientsService: PatientsService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const existing = await this.usersService.findByEmailWithSecrets(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
    });

    const user = await this.usersService.createUser({
      fullName: dto.fullName,
      email: dto.email.toLowerCase().trim(),
      phone: dto.phone,
      passwordHash,
      role: UserRole.PATIENT,
      status: UserStatus.ACTIVE,
      emailVerified: false,
    });

    await this.patientsService.ensureProfile(user._id.toString());

    const tokens = await this.issueTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

    return {
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      tokens,
    };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmailWithSecrets(dto.email);
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (
      user.status === UserStatus.SUSPENDED ||
      user.status === UserStatus.DELETED
    ) {
      throw new ForbiddenException('Account is not active');
    }

    const passwordValid = await argon2.verify(user.passwordHash, dto.password);
    if (!passwordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const tokens = await this.issueTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);

    return {
      user: {
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        emailVerified: user.emailVerified,
      },
      tokens,
    };
  }

  async refresh(dto: RefreshTokenDto): Promise<AuthTokens> {
    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(dto.refreshToken, {
        secret:
          this.configService.get<string>('jwt.refreshSecret') ||
          'dev-only-refresh-secret-change-in-production',
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const user = await this.usersService.findByIdWithRefreshToken(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh session not found');
    }

    const matches = await argon2.verify(user.refreshTokenHash, dto.refreshToken);
    if (!matches) {
      throw new UnauthorizedException('Refresh token mismatch');
    }

    const tokens = await this.issueTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    await this.storeRefreshToken(user._id.toString(), tokens.refreshToken);
    return tokens;
  }

  async logout(userId: string): Promise<{ loggedOut: true }> {
    await this.usersService.setRefreshTokenHash(userId, null);
    return { loggedOut: true };
  }

  async forgotPassword(dto: ForgotPasswordDto): Promise<{ accepted: true }> {
    // Always return generic acceptance to prevent account enumeration.
    // Email delivery will be wired in Phase 12 (Notifications).
    await this.usersService.findByEmailWithSecrets(dto.email);
    return { accepted: true };
  }

  async resetPassword(_dto: ResetPasswordDto): Promise<{ reset: boolean }> {
    // Token verification & password update will use Notification token store in Phase 12.
    throw new UnauthorizedException('Invalid or expired reset token');
  }

  private async issueTokens(
    userId: string,
    email: string,
    role: UserRole,
  ): Promise<AuthTokens> {
    const payload: JwtPayload = { sub: userId, email, role };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.secret') ||
          'dev-only-jwt-secret-change-in-production',
        expiresIn: (this.configService.get<string>('jwt.expiresIn') ||
          '15m') as any,
      }),
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.refreshSecret') ||
          'dev-only-refresh-secret-change-in-production',
        expiresIn: (this.configService.get<string>('jwt.refreshExpiresIn') ||
          '7d') as any,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async storeRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const hash = await argon2.hash(refreshToken, { type: argon2.argon2id });
    await this.usersService.setRefreshTokenHash(userId, hash);
  }
}
