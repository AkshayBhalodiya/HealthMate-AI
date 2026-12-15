import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { UserRole, UserStatus } from '@healthmate/shared';
import * as argon2 from 'argon2';
import { PatientsService } from '../patients/patients.service';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let authService: AuthService;
  const usersServiceMock = {
    findByEmailWithSecrets: jest.fn(),
    findByIdWithRefreshToken: jest.fn(),
    createUser: jest.fn(),
    setRefreshTokenHash: jest.fn(),
  };
  const patientsServiceMock = {
    ensureProfile: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersServiceMock },
        { provide: PatientsService, useValue: patientsServiceMock },
        {
          provide: JwtService,
          useValue: new JwtService({}),
        },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              const map: Record<string, string> = {
                'jwt.secret': 'test-jwt-secret-key-at-least-32-chars',
                'jwt.expiresIn': '15m',
                'jwt.refreshSecret': 'test-refresh-secret-key-at-least-32-chars',
                'jwt.refreshExpiresIn': '7d',
              };
              return map[key];
            },
          },
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  it('registers a new patient, hashes password with Argon2id, and returns tokens', async () => {
    usersServiceMock.findByEmailWithSecrets.mockResolvedValue(null);
    usersServiceMock.createUser.mockImplementation(async (data) => ({
      _id: { toString: () => '507f1f77bcf86cd799439011' },
      ...data,
    }));
    patientsServiceMock.ensureProfile.mockResolvedValue({});
    usersServiceMock.setRefreshTokenHash.mockResolvedValue(undefined);

    const result = await authService.register({
      fullName: 'Aarav Patel',
      email: 'aarav@example.com',
      password: 'StrongPassword@123',
    });

    expect(result.user.email).toBe('aarav@example.com');
    expect(result.user.role).toBe(UserRole.PATIENT);
    expect(result.tokens.accessToken).toBeTruthy();
    expect(result.tokens.refreshToken).toBeTruthy();
    expect(usersServiceMock.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        passwordHash: expect.stringMatching(/^\$argon2id\$/),
      }),
    );
    expect(patientsServiceMock.ensureProfile).toHaveBeenCalledWith(
      '507f1f77bcf86cd799439011',
    );
  });

  it('rejects duplicate registration', async () => {
    usersServiceMock.findByEmailWithSecrets.mockResolvedValue({
      _id: 'existing',
    });

    await expect(
      authService.register({
        fullName: 'Aarav Patel',
        email: 'aarav@example.com',
        password: 'StrongPassword@123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in a valid user and rejects wrong passwords', async () => {
    const hash = await argon2.hash('CorrectPassword@123', {
      type: argon2.argon2id,
    });
    usersServiceMock.findByEmailWithSecrets.mockResolvedValue({
      _id: { toString: () => '507f1f77bcf86cd799439011' },
      fullName: 'Aarav Patel',
      email: 'aarav@example.com',
      passwordHash: hash,
      role: UserRole.PATIENT,
      status: UserStatus.ACTIVE,
      emailVerified: true,
    });
    usersServiceMock.setRefreshTokenHash.mockResolvedValue(undefined);

    const ok = await authService.login({
      email: 'aarav@example.com',
      password: 'CorrectPassword@123',
    });
    expect(ok.tokens.accessToken).toBeTruthy();

    await expect(
      authService.login({
        email: 'aarav@example.com',
        password: 'WrongPassword',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
