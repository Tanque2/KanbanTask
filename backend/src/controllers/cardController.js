import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { assertListOwnership, assertCardOwnership } from '../utils/board.js';
import { notFound, badRequest } from '../utils/httpError.js';

const priorityEnum = z.enum(['ALTA', 'MEDIA', 'BAJA']);

const dueDateField = z
  .union([z.string().datetime({ offset: true }), z.string().length(0), z.null()])
  .optional()
  .transform((v) => (v === undefined ? undefined : v ? new Date(v) : null));

export const createCardSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(120, 'Máximo 120 caracteres'),
  description: z.string().max(500, 'Máximo 500 caracteres').nullish(),
  priority: priorityEnum.optional(),
  dueDate: dueDateField,
  labels: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
});

export const updateCardSchema = z
  .object({
    title: z.string().trim().min(1, 'El título es obligatorio').max(120, 'Máximo 120 caracteres').optional(),
    description: z.string().max(500, 'Máximo 500 caracteres').nullable().optional(),
    priority: priorityEnum.optional(),
    dueDate: dueDateField,
    labels: z.array(z.string().trim().min(1).max(30)).max(10).optional(),
    completed: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, { message: 'Nada que actualizar' });

export const moveCardSchema = z.object({
  listId: z.string().min(1, 'listId es obligatorio'),
  position: z.number().int().min(0),
});

export async function createCard(req, res) {
  const list = await assertListOwnership(req.params.listId, req.userId);
  if (!list) throw notFound('Lista no encontrada');

  const count = await prisma.card.count({ where: { listId: list.id } });
  if (list.cardLimit != null && count >= list.cardLimit) {
    throw badRequest(`La lista "${list.title}" ha alcanzado su límite de ${list.cardLimit} tarjetas`);
  }

  const card = await prisma.card.create({
    data: {
      title: req.body.title,
      description: req.body.description ?? null,
      priority: req.body.priority ?? 'MEDIA',
      dueDate: req.body.dueDate ?? null,
      labels: req.body.labels ?? [],
      position: count,
      listId: list.id,
    },
  });
  res.status(201).json({ card });
}

export async function updateCard(req, res) {
  const card = await assertCardOwnership(req.params.id, req.userId);
  if (!card) throw notFound('Tarjeta no encontrada');

  const updated = await prisma.card.update({ where: { id: card.id }, data: req.body });
  res.json({ card: updated });
}

export async function deleteCard(req, res) {
  const card = await assertCardOwnership(req.params.id, req.userId);
  if (!card) throw notFound('Tarjeta no encontrada');

  await prisma.card.delete({ where: { id: card.id } });

  const rest = await prisma.card.findMany({ where: { listId: card.listId }, orderBy: { position: 'asc' } });
  await prisma.$transaction(
    rest.map((c, index) => prisma.card.update({ where: { id: c.id }, data: { position: index } })),
  );

  res.json({ message: 'Tarjeta eliminada', id: card.id });
}

export async function moveCard(req, res) {
  const card = await assertCardOwnership(req.params.id, req.userId);
  if (!card) throw notFound('Tarjeta no encontrada');

  const targetList = await assertListOwnership(req.body.listId, req.userId);
  if (!targetList) throw notFound('Lista de destino no encontrada');

  const fromListId = card.listId;
  const toListId = targetList.id;

  await prisma.$transaction(async (tx) => {

    await tx.card.update({ where: { id: card.id }, data: { listId: toListId, position: -1 } });

    if (fromListId !== toListId) {
      const origin = await tx.card.findMany({ where: { listId: fromListId }, orderBy: { position: 'asc' } });
      for (let i = 0; i < origin.length; i++) {
        await tx.card.update({ where: { id: origin[i].id }, data: { position: i } });
      }
    }

    const dest = await tx.card.findMany({
      where: { listId: toListId, NOT: { id: card.id } },
      orderBy: { position: 'asc' },
    });
    const clamped = Math.max(0, Math.min(req.body.position, dest.length));
    dest.splice(clamped, 0, { id: card.id });
    for (let i = 0; i < dest.length; i++) {
      await tx.card.update({ where: { id: dest[i].id }, data: { position: i } });
    }
  });

  const updated = await prisma.card.findUnique({ where: { id: card.id } });
  res.json({ card: updated });
}
