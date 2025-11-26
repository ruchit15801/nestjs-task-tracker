import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

type JwtPayload = {
  sub: string;
  [key: string]: unknown;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext) {
    const candidate = context.switchToHttp().getRequest<unknown>();
    if (!this.isHttpRequest(candidate)) {
      throw new UnauthorizedException('Unsupported context');
    }
    const request = candidate;
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Missing bearer token');
    }
    try {
      const secret = this.configService.get<string>('JWT_SECRET');
      if (!secret) {
        throw new UnauthorizedException('JWT secret is not configured');
      }
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret,
      });
      (request as Request & { user?: unknown }).user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }

  private extractToken(request: Request) {
    const header = request.get('authorization');
    if (!header) {
      return null;
    }
    const [type, token] = header.split(' ');
    if (type?.toLowerCase() !== 'bearer' || !token) {
      return null;
    }
    return token;
  }

  private isHttpRequest(value: unknown): value is Request {
    if (!value || typeof value !== 'object') {
      return false;
    }
    return 'headers' in value && 'get' in value;
  }
}
