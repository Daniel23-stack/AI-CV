import { SetMetadata } from '@nestjs/common';

export const RateLimit = (limit: number, windowSeconds: number = 60) =>
  SetMetadata('rateLimit', { limit, windowSeconds });

