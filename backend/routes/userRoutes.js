import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  getAdminUsers,
  getAdminUserById,
  toggleUserStatus,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// User profile routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.put('/profile/password', protect, changePassword);

// Admin user management routes
router.get('/admin', protect, admin, getAdminUsers);
router.get('/admin/:id', protect, admin, getAdminUserById);
router.put('/admin/:id/status', protect, admin, toggleUserStatus);

export default router;
