import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../employees/entities/user.entity';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserRepo = {
    findOne: jest.fn(),
    update: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock_token'),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      const config = {
        'jwt.secret': 'test_secret',
        'jwt.expiresIn': '1h',
        'jwt.refreshSecret': 'test_refresh',
        'jwt.refreshExpiresIn': '7d',
      };
      return config[key];
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateUser', () => {
    it('should return null if user not found', async () => {
      mockUserRepo.findOne.mockResolvedValue(null);
      const result = await service.validateUser('unknown', 'pass');
      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access and refresh tokens', async () => {
      const mockUser = {
        id: 1,
        employeeId: 1,
        username: 'test',
        role: 'EMPLOYEE',
        employee: { fullName: 'Test User' },
      } as any;

      mockUserRepo.update.mockResolvedValue(undefined);

      const result = await service.login(mockUser);

      expect(result.accessToken).toBe('mock_token');
      expect(result.refreshToken).toBe('mock_token');
      expect(result.user.username).toBe('test');
      expect(mockJwtService.sign).toHaveBeenCalledTimes(2);
    });
  });

  describe('logout', () => {
    it('should clear refresh token', async () => {
      mockUserRepo.update.mockResolvedValue(undefined);
      await service.logout(1);
      expect(mockUserRepo.update).toHaveBeenCalledWith(1, {
        refreshToken: null,
      });
      expect(mockUserRepo.update).toHaveBeenCalledTimes(1);
    });
  });
});
