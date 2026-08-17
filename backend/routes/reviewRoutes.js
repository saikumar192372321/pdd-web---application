import express from 'express';
import {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
  getAdminReviews,
  moderateReview,
} from '../controllers/reviewController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { reviewSchema } from '../middleware/validate.js';

const router = express.Router();

// Public
router.get('/product/:id', getProductReviews);

// Private
router.post('/', protect, reviewSchema, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);

// Admin
router.get('/admin', protect, admin, getAdminReviews);
router.put('/:id/moderate', protect, admin, moderateReview);

export default router;
