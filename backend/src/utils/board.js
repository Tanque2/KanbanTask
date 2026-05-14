import { prisma } from '../config/prisma.js';

export const DEFAULT_LISTS = ['Pendientes', 'En Progreso', 'Completadas'];

export async function createDefaultBoard(userId) {
  await prisma.list.createMany({
    data: DEFAULT_LISTS.map((title, index) => ({
      title,
      position: index,
      userId,
    })),
  });
}

export async function getBoardForUser(userId) {
  const lists = await prisma.list.findMany({
    where: { userId },
    orderBy: { position: 'asc' },
    include: {
      cards: { orderBy: { position: 'asc' } },
    },
  });
  return { lists };
}

export async function assertListOwnership(listId, userId) {
  const list = await prisma.list.findUnique({ where: { id: listId } });
  if (!list || list.userId !== userId) return null;
  return list;
}

export async function assertCardOwnership(cardId, userId) {
  const card = await prisma.card.findUnique({
    where: { id: cardId },
    include: { list: true },
  });
  if (!card || card.list.userId !== userId) return null;
  return card;
}
