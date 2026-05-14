import { HttpError } from '../utils/httpError.js';
import { env } from '../config/env.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Ruta no encontrada' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.code === 'P2002') {
    return res.status(409).json({ error: 'El recurso ya existe' });
  }

  if (err?.code === 'P2025') {
    return res.status(404).json({ error: 'Recurso no encontrado' });
  }

  if (!env.isProd) console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
