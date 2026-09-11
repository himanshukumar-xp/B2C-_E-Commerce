const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const addOrderItems = async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      discountAmount,
      totalPrice,
    } = req.body;

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items found in request',
      });
    }

    if (!shippingAddress || !shippingAddress.address || !shippingAddress.city) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid shipping address',
      });
    }

    const order = new Order({
      orderItems: orderItems.map((item) => ({
        ...item,
        product: item.product || item._id,
      })),
      user: req.user._id,
      shippingAddress,
      paymentMethod: paymentMethod || 'Card',
      itemsPrice: Number(itemsPrice),
      taxPrice: Number(taxPrice) || 0,
      shippingPrice: Number(shippingPrice) || 0,
      discountAmount: Number(discountAmount) || 0,
      totalPrice: Number(totalPrice),
      status: 'Pending',
    });

    const createdOrder = await order.save();
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order: createdOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check ownership or admin safely
    const orderUserId = (order.user?._id || order.user)?.toString();
    const reqUserId = (req.user?._id || req.user)?.toString();
    if (orderUserId && reqUserId && orderUserId !== reqUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this order',
      });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Process Demo Payment & Update order to paid
// @route   POST or PUT /api/orders/:id/pay
// @access  Private
const updateOrderToPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check authorization safely (supporting populated or unpopulated user)
    const orderUserId = (order.user?._id || order.user)?.toString();
    const reqUserId = (req.user?._id || req.user)?.toString();

    if (orderUserId && reqUserId && orderUserId !== reqUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to complete payment for this order',
      });
    }

    const {
      paymentMethod,
      transactionId,
      id,
      cardLast4,
      upiId,
      payerName,
    } = req.body;

    order.isPaid = true;
    order.paidAt = Date.now();
    order.status = 'Processing';
    if (paymentMethod) order.paymentMethod = paymentMethod;

    const txnIdentifier = transactionId || id || `DEMO_TXN_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    order.paymentResult = {
      id: txnIdentifier,
      status: 'COMPLETED',
      update_time: new Date().toISOString(),
      email_address: req.user?.email || 'customer@nexus.com',
      cardLast4: cardLast4 || (paymentMethod === 'Card' ? '4242' : undefined),
      upiId: upiId || (paymentMethod === 'UPI' ? `${(req.user?.name || 'customer').toLowerCase().replace(/\s+/g, '')}@upi` : undefined),
      payerName: payerName || req.user?.name || 'Alex Johnson',
    };

    // Deduct stock for items safely
    if (order.orderItems && Array.isArray(order.orderItems)) {
      for (const item of order.orderItems) {
        if (item.product) {
          try {
            const product = await Product.findById(item.product);
            if (product) {
              product.stock = Math.max(0, (product.stock || 0) - (item.qty || 1));
              await product.save();
            }
          } catch (e) {
            // non-fatal stock decrement warning
            console.warn('Stock decrement warning for product:', item.product, e.message);
          }
        }
      }
    }

    const updatedOrder = await order.save();

    res.json({
      success: true,
      message: 'Demo payment processed successfully! Order status updated to Processing.',
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate('user', 'id name email')
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order fulfillment status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    order.status = status || order.status;
    if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }

    const updatedOrder = await order.save();
    res.json({
      success: true,
      message: `Order status updated to ${order.status}`,
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel order with reason & restore inventory
// @route   POST /api/orders/:id/cancel
// @access  Private
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check ownership or admin safely
    const orderUserId = (order.user?._id || order.user)?.toString();
    const reqUserId = (req.user?._id || req.user)?.toString();
    if (orderUserId && reqUserId && orderUserId !== reqUserId && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this order',
      });
    }

    if (order.status === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'This order has already been cancelled',
      });
    }

    if (order.status === 'Delivered') {
      return res.status(400).json({
        success: false,
        message: 'Delivered orders cannot be cancelled directly. Please initiate a return instead.',
      });
    }

    const { reason, comments } = req.body;

    order.status = 'Cancelled';
    order.cancellationReason = reason || 'Customer requested cancellation';
    order.cancellationComments = comments || '';
    order.cancelledAt = Date.now();

    // If order was paid, mark demo refund as complete
    if (order.isPaid) {
      order.refundStatus = 'REFUNDED';
    }

    // Restore stock to inventory
    for (const item of order.orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock = product.stock + item.qty;
        await product.save();
      }
    }

    const updatedOrder = await order.save();

    res.json({
      success: true,
      message: order.isPaid
        ? `Order #${order._id.toString().slice(-6)} has been cancelled. Demo refund of $${order.totalPrice.toFixed(2)} credited back.`
        : `Order #${order._id.toString().slice(-6)} has been cancelled successfully.`,
      order: updatedOrder,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  addOrderItems,
  getOrderById,
  updateOrderToPaid,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
};
