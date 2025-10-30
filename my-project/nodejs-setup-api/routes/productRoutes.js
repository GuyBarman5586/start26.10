const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

// Public routes
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);

// Protected routes (require authentication)
router.use(protect);

// Regular user routes
router.post('/', productController.createProduct);
router.put('/:id', productController.updateProduct);
router.delete('/:id', productController.deleteProduct);
router.patch('/:id/stock', productController.updateStock);

// Admin only routes
router.use(authorize('admin'));
router.post('/bulk', productController.bulkCreateProducts);
router.delete('/:id/permanent', productController.hardDeleteProduct);

module.exports = router;