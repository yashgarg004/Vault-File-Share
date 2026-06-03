import express from 'express'
import authMiddleware from '../../middleware/authMiddleware.js';
import { editUserProfile, getProfileByUsername, getUserProfile } from '../../contoller/profile/editProfilecontroller.js';

const router = express.Router();

router.get('/', authMiddleware, getUserProfile);

router.put('/edit', authMiddleware, editUserProfile);

router.get('/:userName', getProfileByUsername);

export default router;
