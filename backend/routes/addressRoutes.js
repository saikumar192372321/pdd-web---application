import express from 'express';
import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from '../controllers/addressController.js';
import { protect } from '../middleware/authMiddleware.js';
import { addressSchema } from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', getAddresses);
router.post('/', addressSchema, addAddress);
router.put('/:id', addressSchema, updateAddress);
router.delete('/:id', deleteAddress);
router.put('/:id/default', setDefaultAddress);

export default router;
