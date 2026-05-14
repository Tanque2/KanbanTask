import { jest } from '@jest/globals';
import request from 'supertest';
import { app, resetDb, closeDb, sessionCookie } from './helpers.js';

let cookie;

beforeEach(async () => {
  await resetDb();
  const reg = await request(app)
    .post('/api/auth/register')
    .send({ email: 'user@example.com', password: 'password123' });
  cookie = sessionCookie(reg);
});

afterAll(() => closeDb());

const auth = (req) => req.set('Cookie', cookie);

describe('Tablero, listas y tarjetas', () => {
  test('GET /api/board devuelve las 3 listas por defecto', async () => {
    const res = await auth(request(app).get('/api/board'));
    expect(res.status).toBe(200);
    expect(res.body.lists).toHaveLength(3);
    expect(res.body.lists[0]).toHaveProperty('cards');
  });

  test('crea una lista, una tarjeta y la edita', async () => {
    const list = await auth(request(app).post('/api/lists')).send({ title: 'Proyecto TFG' });
    expect(list.status).toBe(201);
    const listId = list.body.list.id;

    const card = await auth(request(app).post(`/api/lists/${listId}/cards`)).send({
      title: 'Escribir introducción',
      priority: 'ALTA',
    });
    expect(card.status).toBe(201);
    expect(card.body.card.priority).toBe('ALTA');
    const cardId = card.body.card.id;

    const upd = await auth(request(app).patch(`/api/cards/${cardId}`)).send({ completed: true });
    expect(upd.status).toBe(200);
    expect(upd.body.card.completed).toBe(true);
  });

  test('mueve una tarjeta entre listas', async () => {
    const board = await auth(request(app).get('/api/board'));
    const [pendientes, enProgreso] = board.body.lists;

    const card = await auth(request(app).post(`/api/lists/${pendientes.id}/cards`)).send({ title: 'Tarea X' });
    const cardId = card.body.card.id;

    const moved = await auth(request(app).patch(`/api/cards/${cardId}/move`)).send({
      listId: enProgreso.id,
      position: 0,
    });
    expect(moved.status).toBe(200);
    expect(moved.body.card.listId).toBe(enProgreso.id);
  });

  test('rechaza crear una tarjeta cuando se supera el límite de la lista', async () => {
    const list = await auth(request(app).post('/api/lists')).send({ title: 'WIP', cardLimit: 1 });
    const listId = list.body.list.id;

    const first = await auth(request(app).post(`/api/lists/${listId}/cards`)).send({ title: 'Una' });
    expect(first.status).toBe(201);

    const second = await auth(request(app).post(`/api/lists/${listId}/cards`)).send({ title: 'Otra' });
    expect(second.status).toBe(400);
    expect(second.body.error).toMatch(/límite/i);
  });

  test('GET /api/summary calcula el progreso', async () => {
    const board = await auth(request(app).get('/api/board'));
    const listId = board.body.lists[0].id;

    const c1 = await auth(request(app).post(`/api/lists/${listId}/cards`)).send({ title: 'A' });
    await auth(request(app).post(`/api/lists/${listId}/cards`)).send({ title: 'B' });
    await auth(request(app).patch(`/api/cards/${c1.body.card.id}`)).send({ completed: true });

    const res = await auth(request(app).get('/api/summary'));
    expect(res.status).toBe(200);
    expect(res.body.totals.cards).toBe(2);
    expect(res.body.progress).toBe(50);
  });

  test('no se puede acceder al tablero sin sesión', async () => {
    const res = await request(app).get('/api/board');
    expect(res.status).toBe(401);
  });
});
