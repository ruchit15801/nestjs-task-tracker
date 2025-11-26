import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { LoginRequestDto } from './dto/login-request.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(dto: LoginRequestDto) {
    const username = this.configService.get<string>('AUTH_USERNAME');
    const password = this.configService.get<string>('AUTH_PASSWORD');
    if (dto.username !== username || dto.password !== password) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { sub: dto.username };
    return {
      access_token: await this.jwtService.signAsync(payload),
    };
  }
}
