import express from 'express';
import {
  getAssignments,
  createAssignment,
  toggleAssignmentStatus,
  importAssignmentsBulk,
  deleteAssignment,
  getPlacements,
  createPlacement,
  updatePlacement,
  deletePlacement,
  getEmails,
  createEmailItem,
  confirmEmailToAssignment,
  getIntegrationStatus,
} from '../controllers/academicController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();
router.use(protect);

// Integrations Status
router.get('/integrations/status', getIntegrationStatus);

// Assignments & Moodle
router.route('/assignments').get(getAssignments).post(createAssignment);
router.post('/assignments/import', importAssignmentsBulk);
router.patch('/assignments/:id/toggle', toggleAssignmentStatus);
router.delete('/assignments/:id', deleteAssignment);

// Placements & Companies
router.route('/placements').get(getPlacements).post(createPlacement);
router.route('/placements/:id').put(updatePlacement).delete(deletePlacement);

// Emails
router.route('/emails').get(getEmails).post(createEmailItem);
router.post('/emails/:id/confirm', confirmEmailToAssignment);

export default router;
