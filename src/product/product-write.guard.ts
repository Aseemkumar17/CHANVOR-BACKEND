import { createHash, timingSafeEqual } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ProductWriteGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const expected = process.env.PRODUCT_ADMIN_KEY;
    if (!expected && process.env.NODE_ENV !== 'production') return true;

    const key = context.switchToHttp().getRequest<Request>().get('x-api-key');
    if (
      !expected ||
      !key ||
      !timingSafeEqual(this.digest(key), this.digest(expected))
    ) {
      throw new UnauthorizedException('A valid API key is required.');
    }
    return true;
  }

  private digest(value: string) {
    return createHash('sha256').update(value).digest();
  }
}
