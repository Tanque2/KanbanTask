import { jest } from '@jest/globals';
import request from 'supertest';
import { app, prisma, resetDb, closeDb } from './helpers.js';

beforeEach(() => resetDb());
afterAll(() => closeDb());

describe('Autenticación', () => {
  test('registra un usuario, devuelve 201 y crea el tablero por defecto', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'ana@example.com', password: 'password123' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('ana@example.com');
    expect(res.headers['set-cookie']).toBeDefined();

    const lists = await prisma.list.findMany({ where: { user: { email: 'ana@example.com' } } });
    expect(lists.map((l) => l.title).sort()).toEqual(['Completadas', 'En Progreso', 'Pendientes']);
  });

  test('rechaza contraseña de menos de 8 caracteres con mensaje claro', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'bob@example.com', password: '1234' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Mínimo 8 caracteres/i);
  });

  test('rechaza email ya registrado', async () => {
    await request(app).post('/api/auth/register').send({ email: 'dup@example.com', password: 'password123' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'dup@example.com', password: 'password123' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/ya registrado/i);
  });

  test('login correcto y login con credenciales incorrectas', async () => {
    await request(app).post('/api/auth/register').send({ email: 'c@example.com', password: 'password123' });

    const ok = await request(app).post('/api/auth/login').send({ email: 'c@example.com', password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe('c@example.com');

    const bad = await request(app).post('/api/auth/login').send({ email: 'c@example.com', password: 'wrong-pass' });
    expect(bad.status).toBe(401);
  });

  test('GET /api/auth/me requiere sesión', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});
