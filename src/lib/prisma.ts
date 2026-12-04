import { Prisma, PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Retries a Prisma write if a generated unique field (e.g. fileNumber, billNumber) collides.
 */
export async function retryOnUniqueConflict<T>(
  operation: () => Promise<T>,
  targetField?: string,
  maxAttempts = 5
): Promise<T> {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const isUniqueError =
        error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

      if (!isUniqueError || attempt === maxAttempts) {
        throw error;
      }

      if (targetField) {
        const metaTarget = error.meta?.target;
        const targets = Array.isArray(metaTarget) ? metaTarget : [String(metaTarget || '')];
        if (!targets.some((t) => String(t).includes(targetField))) {
          throw error;
        }
      }
    }
  }
  throw new Error('Exhausted unique conflict retries');
}
