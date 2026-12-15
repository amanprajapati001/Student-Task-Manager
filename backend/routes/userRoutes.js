import express from 'express';
import { body } from 'express-validator';
import { getUserProfile, updateUserProfile } from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/profile')
  .get(getUserProfile)
  .put(
    [
      body('name')
        .optional()
        .trim()
        .isLength({ min: 2, max: 80 })
        .withMessage('Name must be between 2 and 80 characters'),
      body('email')
        .optional()
        .trim()
        .isEmail()
        .withMessage('Please provide a valid email address'),
      body('newPassword')
        .optional({ values: 'falsy' })
        .isLength({ min: 6 })
        .withMessage('New password must be at least 6 characters'),
    ],
    validateRequest,
    updateUserProfile
  );

export default router;
