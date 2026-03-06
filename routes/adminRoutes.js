import express from 'express';
import {
  loginAdmin,
  getAllOrders,
  deliverOrder,
  cancelOrder,
  getOrderStats,
  getAllProductsAdmin
} from '../controllers/adminController.js';
import {
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', loginAdmin);

router.use(authenticateAdmin);

router.get('/stats', getOrderStats);
router.get('/orders', getAllOrders);
router.put('/orders/:id/deliver', deliverOrder);
router.put('/orders/:id/cancel', cancelOrder);

router.get('/products', getAllProductsAdmin);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);

export default router;
