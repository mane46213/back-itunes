import express from 'express';
import { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import { authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Routes publiques
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Routes protégées (admin seulement)
router.post('/', authenticateAdmin, createProduct);
router.put('/:id', authenticateAdmin, updateProduct);
router.delete('/:id', authenticateAdmin, deleteProduct);

export default router;
