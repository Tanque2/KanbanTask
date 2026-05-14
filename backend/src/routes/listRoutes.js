import { Router } from 'express';
import { validateBody } from '../middlewares/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createList,
  updateList,
  deleteList,
  createListSchema,
  updateListSchema,
} from '../controllers/listController.js';
import { createCard, createCardSchema } from '../controllers/cardController.js';

const router = Router();

router.post('/', validateBody(createListSchema), asyncHandler(createList));
router.patch('/:id', validateBody(updateListSchema), asyncHandler(updateList));
router.delete('/:id', asyncHandler(deleteList));

router.post('/:listId/cards', validateBody(createCardSchema), asyncHandler(createCard));

export default router;
