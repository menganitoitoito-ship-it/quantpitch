import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as typeof globalThis & { quantPitchPrisma?: PrismaClient };

export const prisma = globalForPrisma.quantPitchPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.quantPitchPrisma = prisma;
