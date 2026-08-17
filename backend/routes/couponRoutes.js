import express from 'express';
import {
  validateCoupon,
  getAdminCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from '../controllers/couponController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { couponSchema } from '../middleware/validate.js';

const router = express.Router();

// User — validate coupon
router.post('/validate', protect, validateCoupon);

// Admin
router.get('/admin', protect, admin, getAdminCoupons);
router.post('/', protect, admin, couponSchema, createCoupon);
router.put('/:id', protect, admin, updateCoupon);
router.delete('/:id', protect, admin, deleteCoupon);

export default router;
