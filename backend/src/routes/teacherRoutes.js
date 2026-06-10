import express from 'express';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../controllers/teacherController.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(admin);

router.route('/')
  .get(getTeachers)
  .post(createTeacher);

router.route('/:id')
  .put(updateTeacher)
  .delete(deleteTeacher);

export default router;
