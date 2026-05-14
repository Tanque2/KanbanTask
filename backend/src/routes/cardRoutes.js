import { Router } from 'express';
import { validateBody } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  updateCard,
  deleteCard,
  moveCard,
  updateCardSchema,
  moveCardSchema,
} from '../controllers/cardController.js';

const router = Router();

router.patch('/:id/move', validateBody(moveCardSchema), asyncHandler(moveCard));
router.patch('/:id', validateBody(updateCardSchema), asyncHandler(updateCard));
router.delete('/:id', asyncHandler(deleteCard));

export default router;
