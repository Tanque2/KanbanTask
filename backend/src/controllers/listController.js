import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { assertListOwnership } from '../utils/board.js';
import { notFound } from '../utils/httpError.js';

export const createListSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(30, 'Máximo 30 caracteres'),
  cardLimit: z.number().int().positive().max(999).nullish(),
});

export const updateListSchema = z
  .object({
    title: z.string().trim().min(1, 'El título es obligatorio').max(30, 'Máximo 30 caracteres').optional(),
    cardLimit: z.number().int().positive().max(999).nullable().optional(),
    position: z.number().int().min(0).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nada que actualizar' });

export async function createList(req, res) {
  const { title, cardLimit } = req.body;
  const count = await prisma.list.count({ where: { userId: req.userId } });
  const list = await prisma.list.create({
    data: { title, cardLimit: cardLimit ?? null, position: count, userId: req.userId },
    include: { cards: true },
  });
  res.status(201).json({ list });
}

export async function updateList(req, res) {
  const list = await assertListOwnership(req.params.id, req.userId);
  if (!list) throw notFound('Lista no encontrada');

  const updated = await prisma.list.update({
    where: { id: list.id },
    data: req.body,
    include: { cards: { orderBy: { position: 'asc' } } },
  });
  res.json({ list: updated });
}

export async function deleteList(req, res) {
  const list = await assertListOwnership(req.params.id, req.userId);
  if (!list) throw notFound('Lista no encontrada');

  await prisma.list.delete({ where: { id: list.id } });

  const rest = await prisma.list.findMany({ where: { userId: req.userId }, orderBy: { position: 'asc' } });
  await prisma.$transaction(
    rest.map((l, index) => prisma.list.update({ where: { id: l.id }, data: { position: index } })),
  );

  res.json({ message: 'Lista eliminada', id: list.id });
}
