const express = require('express');
const router = express.Router();
const {
  getProducts,
  getCategories,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/security');

router.route('/')
  .get(getProducts)
  .post(protect, createProduct);

router.get('/categories', getCategories);
router.get('/featured', getFeaturedProducts);

router.route('/:id')
  .get(validateObjectId('id'), getProductById)
  .put(protect, validateObjectId('id'), updateProduct)
  .delete(protect, validateObjectId('id'), deleteProduct);

router.route('/:id/reviews')
  .post(protect, validateObjectId('id'), createProductReview);

module.exports = router;
