import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { User } from './entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  async validate(payload: { sub: string; email: string; name: string; accessTier: string }): Promise<User> {
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      accessTier: payload.accessTier as any,
      role: "student",
      school: null,
      grade: 12,
      preferredLanguage: "en",
      province: null,
      passwordHash: null,
      paidUntil: null,
      freeTierEndDate: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;
  }
}
