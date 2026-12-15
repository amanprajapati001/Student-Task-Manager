import express from 'express';
import { body } from 'express-validator';
import { getNotes, createNote, updateNote, deleteNote } from '../controllers/noteController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getNotes)
  .post(
    [
      body('title').trim().notEmpty().withMessage('Note title is required'),
      body('content').trim().notEmpty().withMessage('Note content is required'),
    ],
    validateRequest,
    createNote
  );

router.route('/:id').put(updateNote).delete(deleteNote);

export default router;
