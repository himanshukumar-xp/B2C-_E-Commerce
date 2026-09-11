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

router.route('/')
  .post(protect, addOrderItems)
  .get(protect, admin, getAllOrders);

router.route('/myorders')
  .get(protect, getMyOrders);

router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/pay')
  .post(protect, updateOrderToPaid)
  .put(protect, updateOrderToPaid);

router.route('/:id/cancel')
  .post(protect, cancelOrder);

router.route('/:id/status')
  .put(protect, admin, updateOrderStatus);

module.exports = router;
