import express from 'express';
import { registerTeacher, loginUser } from '../controllers/authController.js';

const router = express.Router();

router.post('/signup', registerTeacher);
router.post('/login', loginUser);

export default router;
