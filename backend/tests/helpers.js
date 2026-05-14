import { createApp } from '../src/app.js';
import { prisma, disconnectPrisma } from '../src/config/prisma.js';

export const app = createApp();

export async function resetDb() {
  await prisma.user.deleteMany();
}

export async function closeDb() {
  await disconnectPrisma();
}

export function sessionCookie(res) {
  const setCookie = res.headers['set-cookie'] ?? [];
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

export { prisma };
