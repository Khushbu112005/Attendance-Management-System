import express from 'express';
import {
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getClassesAndSections,
} from '../controllers/studentController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Metadata route must be defined BEFORE the ID param route
router.get('/meta/classes-sections', protect, getClassesAndSections);

router.route('/')
  .get(protect, getStudents)
  .post(protect, admin, createStudent);

router.route('/:id')
  .get(protect, getStudentById)
  .put(protect, admin, updateStudent)
  .delete(protect, admin, deleteStudent);

export default router;
