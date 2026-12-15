import express from 'express';
import { body } from 'express-validator';
import {
  getSubjects,
  createSubject,
  markAttendance,
  addTimetableSlot,
  deleteTimetableSlot,
  toggleSyllabusTopic,
  importSubjectsBulk,
  deleteSubject,
} from '../controllers/subjectController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();
router.use(protect);

router
  .route('/')
  .get(getSubjects)
  .post(
    [body('name').trim().notEmpty().withMessage('Subject name is required')],
    validateRequest,
    createSubject
  );

router.post('/import', importSubjectsBulk);

router.patch(
  '/:id/attendance',
  [body('action').isIn(['present', 'absent']).withMessage('Action must be present or absent')],
  validateRequest,
  markAttendance
);

router.post('/:id/slots', addTimetableSlot);
router.delete('/:id/slots/:slotId', deleteTimetableSlot);
router.patch('/:id/syllabus/:topicId', toggleSyllabusTopic);
router.delete('/:id', deleteSubject);

export default router;
