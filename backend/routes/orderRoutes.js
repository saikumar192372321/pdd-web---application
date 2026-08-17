import express from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderDetails,
  getAdminOrders,
  updateOrderStatus,
  cancelOrder
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .post(protect, createOrder)
  .get(protect, getUserOrders);

router.get('/admin', protect, admin, getAdminOrders);

router.route('/:id')
  .get(protect, getOrderDetails);

router.put('/:id/status', protect, admin, updateOrderStatus);
router.put('/:id/cancel', protect, cancelOrder);

export default router;
