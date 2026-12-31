const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order with price tampering & stock verification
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

    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No order items found in request',
      });
    }

    if (orderItems.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Order items limit exceeded (maximum 50 items per order)',
      });
    }

    if (!shippingAddress || typeof shippingAddress !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid shipping address',
      });
    }

    const { fullName, address, city, postalCode, country, phone } = shippingAddress;
    if (!fullName || !address || !city) {
      return res.status(400).json({
        success: false,
        message: 'Please provide full name, street address, and city',
      });
    }

    // Server-side inventory & price verification against database records
    let calculatedItemsPrice = 0;
    const verifiedOrderItems = [];

    for (const item of orderItems) {
      const productId = item.product || item._id;

      if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
          success: false,
          message: `Invalid product ID in order items: ${productId}`,
        });
      }

      const qty = parseInt(item.qty);
      if (isNaN(qty) || qty < 1 || qty > 100) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for item ${item.title || productId}. Must be between 1 and 100.`,
        });
      }

      const dbProduct = await Product.findById(productId);
      if (!dbProduct) {
        return res.status(404).json({
          success: false,
          message: `Product '${item.title || productId}' was not found in catalog`,
        });
      }

      // Check stock sufficiency
      if (dbProduct.stock < qty) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for '${dbProduct.title}'. Available: ${dbProduct.stock}, requested: ${qty}`,
        });
      }

      // Authoritative server-side price from database (prevents price tampering)
      const officialUnitPrice = Number((dbProduct.discountPrice || dbProduct.price).toFixed(2));
      calculatedItemsPrice += officialUnitPrice * qty;

      verifiedOrderItems.push({
        product: dbProduct._id,
        title: dbProduct.title,
        qty,
        image: item.image || dbProduct.images[0] || '',
        price: officialUnitPrice,
      });
    }

    calculatedItemsPrice = Number(calculatedItemsPrice.toFixed(2));

    const validatedTax = Math.max(0, Number(taxPrice) || 0);
    const validatedShipping = Math.max(0, Number(shippingPrice) || 0);
    const validatedDiscount = Math.max(0, Number(discountAmount) || 0);

    // Compute verified total
    const computedTotal = Number(
      Math.max(0, calculatedItemsPrice - validatedDiscount + validatedTax + validatedShipping).toFixed(2)
    );

    // Sanitize shipping address
    const safeShipping = {
      fullName: String(fullName).slice(0, 100).trim(),
      address: String(address).slice(0, 200).trim(),
      city: String(city).slice(0, 100).trim(),
      postalCode: postalCode ? String(postalCode).slice(0, 20).trim() : '',
      country: country ? String(country).slice(0, 100).trim() : 'United States',
      phone: phone ? String(phone).slice(0, 30).trim() : '',
    };

    const order = new Order({
      orderItems: verifiedOrderItems,
      user: req.user._id,
      shippingAddress: safeShipping,
      paymentMethod: paymentMethod && typeof paymentMethod === 'string' ? paymentMethod.slice(0, 50) : 'Card',
      itemsPrice: calculatedItemsPrice,
      taxPrice: Number(validatedTax.toFixed(2)),
      shippingPrice: Number(validatedShipping.toFixed(2)),
      discountAmount: Number(validatedDiscount.toFixed(2)),
      totalPrice: computedTotal,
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email').lean();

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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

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

    // Security check: Prevent duplicate payments and repeated stock decrements
    if (order.isPaid) {
      return res.status(400).json({
        success: false,
        message: 'Order has already been paid and processed',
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
    if (paymentMethod && typeof paymentMethod === 'string') {
      order.paymentMethod = paymentMethod.slice(0, 50);
    }

    const txnIdentifier = transactionId || id || `DEMO_TXN_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

    order.paymentResult = {
      id: String(txnIdentifier).slice(0, 100),
      status: 'COMPLETED',
      update_time: new Date().toISOString(),
      email_address: req.user?.email || 'customer@nexus.com',
      cardLast4: cardLast4 ? String(cardLast4).slice(0, 4) : (paymentMethod === 'Card' ? '4242' : undefined),
      upiId: upiId ? String(upiId).slice(0, 50) : (paymentMethod === 'UPI' ? `${(req.user?.name || 'customer').toLowerCase().replace(/\s+/g, '')}@upi` : undefined),
      payerName: payerName ? String(payerName).slice(0, 100) : req.user?.name || 'Alex Johnson',
    };

    // Deduct stock for items safely (once)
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
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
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
      .sort({ createdAt: -1 }).lean();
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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

    const { status } = req.body;
    const allowedStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid order status. Allowed: ${allowedStatuses.join(', ')}`,
      });
    }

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
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid order ID format' });
    }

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
    order.cancellationReason = reason ? String(reason).slice(0, 200).trim() : 'Customer requested cancellation';
    order.cancellationComments = comments ? String(comments).slice(0, 1000).trim() : '';
    order.cancelledAt = Date.now();

    // If order was paid, mark demo refund as complete
    if (order.isPaid) {
      order.refundStatus = 'REFUNDED';
    }

    // Restore stock to inventory
    for (const item of order.orderItems) {
      if (item.product) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock = product.stock + item.qty;
          await product.save();
        }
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
