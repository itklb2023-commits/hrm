import {
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../employees/entities/user.entity';
import { comparePassword } from '../../shared/utils/hash.util';
import { JwtPayload } from './strategies/jwt.strategy';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  /**
   * Validate username + password, trả về user nếu đúng
   */
  async validateUser(username: string, password: string): Promise<User | null> {
    const user = await this.userRepo.findOne({
      where: { username, isActive: true },
      relations: ['employee'],
    });
    if (!user || !user.passwordHash) return null;

    const isMatch = await comparePassword(password, user.passwordHash);
    return isMatch ? user : null;
  }

  /**
   * Tạo access token + refresh token
   */
  async login(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      employeeId: user.employeeId,
      username: user.username,
      role: user.role,
    };

    const accessToken = this.jwtService.sign({ ...payload });
    const refreshToken = this.jwtService.sign({ ...payload }, {
      secret: this.config.get<string>('jwt.refreshSecret'),
      expiresIn: this.config.get<string>('jwt.refreshExpiresIn') as any,
    });

    // Lưu refresh token vào DB
    await this.userRepo.update(user.id, {
      refreshToken,
      lastLoginAt: new Date(),
    });

    this.logger.log(`User ${user.username} logged in`);

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        employeeId: user.employeeId,
        username: user.username,
        role: user.role,
        fullName: user.employee?.fullName,
      },
    };
  }

  /**
   * Làm mới access token từ refresh token
   */
  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('jwt.refreshSecret'),
      });

      const user = await this.userRepo.findOne({
        where: { id: payload.sub, isActive: true },
      });

      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Refresh token không hợp lệ');
      }

      const newPayload: JwtPayload = {
        sub: user.id,
        employeeId: user.employeeId,
        username: user.username,
        role: user.role,
      };

      return {
        accessToken: this.jwtService.sign(newPayload),
      };
    } catch {
      throw new UnauthorizedException('Refresh token hết hạn hoặc không hợp lệ');
    }
  }

  /**
   * Logout — xóa refresh token
   */
  async logout(userId: number): Promise<void> {
    await this.userRepo.update(userId, { refreshToken: null as unknown as string });
  }

  /**
   * Lấy profile user hiện tại
   */
  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({
      where: { id: userId },
      relations: ['employee', 'employee.department', 'employee.position'],
    });
    if (!user) throw new UnauthorizedException();

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      employee: {
        id: user.employee.id,
        employeeCode: user.employee.employeeCode,
        fullName: user.employee.fullName,
        email: user.employee.email,
        phone: user.employee.phone,
        department: user.employee.department?.name,
        position: user.employee.position?.name,
        avatarUrl: user.employee.avatarUrl,
      },
    };
  }
}
