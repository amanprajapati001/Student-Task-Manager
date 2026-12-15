import express from 'express';
import { body } from 'express-validator';
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
} from '../controllers/taskController.js';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from '../models/Task.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(
    [
      body('title')
        .trim()
        .notEmpty()
        .withMessage('Task title is required')
        .isLength({ min: 2, max: 150 })
        .withMessage('Task title must be between 2 and 150 characters'),
      body('description')
        .optional()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters'),
      body('category')
        .isIn(TASK_CATEGORIES)
        .withMessage('Please select a valid category'),
      body('priority')
        .isIn(TASK_PRIORITIES)
        .withMessage('Please select a valid priority level'),
      body('status')
        .optional()
        .isIn(TASK_STATUSES)
        .withMessage('Please select a valid task status'),
      body('dueDate')
        .notEmpty()
        .withMessage('Due date is required')
        .isISO8601()
        .withMessage('Please provide a valid due date'),
    ],
    validateRequest,
    createTask
  )
  .get(getTasks);

router
  .route('/:id')
  .get(getTaskById)
  .put(
    [
      body('title')
        .optional()
        .trim()
        .isLength({ min: 2, max: 150 })
        .withMessage('Task title must be between 2 and 150 characters'),
      body('description')
        .optional()
        .isLength({ max: 2000 })
        .withMessage('Description cannot exceed 2000 characters'),
      body('category')
        .optional()
        .isIn(TASK_CATEGORIES)
        .withMessage('Please select a valid category'),
      body('priority')
        .optional()
        .isIn(TASK_PRIORITIES)
        .withMessage('Please select a valid priority level'),
      body('status')
        .optional()
        .isIn(TASK_STATUSES)
        .withMessage('Please select a valid task status'),
      body('dueDate')
        .optional()
        .isISO8601()
        .withMessage('Please provide a valid due date'),
    ],
    validateRequest,
    updateTask
  )
  .delete(deleteTask);

router.patch(
  '/:id/status',
  [
    body('status')
      .notEmpty()
      .withMessage('Status is required')
      .isIn(TASK_STATUSES)
      .withMessage('Please select a valid task status'),
  ],
  validateRequest,
  updateTaskStatus
);

export default router;
