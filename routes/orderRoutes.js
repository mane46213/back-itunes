import express from 'express';
import { createOrder, getOrderById, checkPaymentStatus } from '../controllers/orderController.js';

const router = express.Router();

router.post('/', createOrder);
router.get('/:id', getOrderById);
router.get('/:id/payment-status', checkPaymentStatus);

export default router;
