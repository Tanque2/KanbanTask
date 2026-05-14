import { ZodError } from 'zod';
import { badRequest } from '../utils/httpError.js';

export function validateBody(schema) {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body ?? {});
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const first = err.issues[0];
        return next(
          badRequest(first?.message ?? 'Datos inválidos', err.issues),
        );
      }
      next(err);
    }
  };
}
