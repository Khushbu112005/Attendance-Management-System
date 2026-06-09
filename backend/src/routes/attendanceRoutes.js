import express from 'express';
import {
  markAttendance,
  getAttendance,
  updateAttendance,
  getAttendanceReport,
  getDashboardStats,
} from '../controllers/attendanceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/mark', markAttendance);
router.get('/', getAttendance);
router.put('/edit', updateAttendance);
router.get('/report', getAttendanceReport);
router.get('/dashboard/stats', getDashboardStats);

export default router;
