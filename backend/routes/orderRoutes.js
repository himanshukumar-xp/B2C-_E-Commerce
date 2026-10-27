const express = require('express');
const router = express.Router();
const {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/security');

router.route('/')
  .post(protect, addOrderItems)
  .get(protect, admin, getAllOrders);

router.route('/myorders')
  .get(protect, getMyOrders);

router.route('/:id')
  .get(protect, validateObjectId('id'), getOrderById);

router.route('/:id/pay')
  .post(protect, validateObjectId('id'), updateOrderToPaid)
  .put(protect, validateObjectId('id'), updateOrderToPaid);

router.route('/:id/cancel')
  .post(protect, validateObjectId('id'), cancelOrder);

router.route('/:id/status')
  .put(protect, admin, validateObjectId('id'), updateOrderStatus);

module.exports = router;
