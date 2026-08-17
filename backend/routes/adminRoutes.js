import express from 'express';
import {
  getDashboardStats,
  getSalesReport,
  getInventoryReport,
  getTopProducts,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin);

router.get('/dashboard', getDashboardStats);
router.get('/reports/sales', getSalesReport);
router.get('/reports/inventory', getInventoryReport);
router.get('/reports/top-products', getTopProducts);

export default router;
