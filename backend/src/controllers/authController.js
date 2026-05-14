import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../config/prisma.js';
import { signToken, authCookieOptions, AUTH_COOKIE } from '../utils/jwt.js';
import { createDefaultBoard } from '../utils/board.js';
import { conflict, unauthorized, notFound } from '../utils/httpError.js';

export const registerSchema = z.object({
  email: z.string({ required_error: 'El email es obligatorio' }).trim().toLowerCase()
    .email('Introduce un email válido'),
  password: z.string({ required_error: 'La contraseña es obligatoria' })
    .min(8, 'Mínimo 8 caracteres'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Introduce un email válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

function publicUser(user) {
  return { id: user.id, email: user.email, createdAt: user.createdAt };
}

function setSessionCookie(res, userId) {
  const token = signToken({ sub: userId });
  res.cookie(AUTH_COOKIE, token, authCookieOptions());
  return token;
}

export async function register(req, res) {
  const { email, password } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw conflict('Usuario ya registrado');

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({ data: { email, passwordHash } });

  await createDefaultBoard(user.id);

  setSessionCookie(res, user.id);
  res.status(201).json({ user: publicUser(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw unauthorized('Email o contraseña incorrectos');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw unauthorized('Email o contraseña incorrectos');

  setSessionCookie(res, user.id);
  res.json({ user: publicUser(user) });
}

export async function logout(_req, res) {
  res.clearCookie(AUTH_COOKIE, { ...authCookieOptions(), maxAge: undefined });
  res.json({ message: 'Sesión cerrada. ¡Vuelve pronto!' });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw notFound('Usuario no encontrado');
  res.json({ user: publicUser(user) });
}
