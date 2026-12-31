const mongoose = require('mongoose');
const Product = require('../models/Product');
const { escapeRegex } = require('../middleware/security');

// @desc    Fetch all products with multi-attribute filtering, search, sorting & pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const rawPage = parseInt(req.query.page);
    const page = !isNaN(rawPage) && rawPage > 0 ? rawPage : 1;

    const rawLimit = parseInt(req.query.limit);
    const limit = !isNaN(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 24;
    const skip = (page - 1) * limit;

    const query = {};

    // 1. Keyword Search across title, brand, description, and category (protected against ReDoS)
    if (typeof req.query.keyword === 'string' && req.query.keyword.trim() !== '') {
      const safeKeyword = escapeRegex(req.query.keyword.trim());
      const keywordRegex = { $regex: safeKeyword, $options: 'i' };
      query.$or = [
        { title: keywordRegex },
        { brand: keywordRegex },
        { description: keywordRegex },
        { category: keywordRegex },
      ];
    }

    // 2. Category Filter (protected against ReDoS)
    if (
      typeof req.query.category === 'string' &&
      req.query.category.trim() !== '' &&
      req.query.category.toLowerCase() !== 'all'
    ) {
      const safeCategory = escapeRegex(req.query.category.trim());
      query.category = { $regex: `^${safeCategory}$`, $options: 'i' };
    }

    // 3. Price Range Filter with number validation
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);
    if (!isNaN(minPrice) && minPrice >= 0) {
      query.price = query.price || {};
      query.price.$gte = minPrice;
    }
    if (!isNaN(maxPrice) && maxPrice >= 0) {
      query.price = query.price || {};
      query.price.$lte = maxPrice;
    }

    // 4. Rating Filter with 0-5 range check
    const ratingVal = Number(req.query.rating);
    if (!isNaN(ratingVal) && ratingVal >= 0 && ratingVal <= 5) {
      query.rating = { $gte: ratingVal };
    }

    // 5. In Stock Only
    if (req.query.inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    // 6. Featured Only
    if (req.query.featured === 'true') {
      query.isFeatured = true;
    }

    // Sorting strategy
    let sortOption = { createdAt: -1 }; // default newest
    if (req.query.sort === 'price-asc') {
      sortOption = { price: 1 };
    } else if (req.query.sort === 'price-desc') {
      sortOption = { price: -1 };
    } else if (req.query.sort === 'rating') {
      sortOption = { rating: -1, numReviews: -1 };
    } else if (req.query.sort === 'popular') {
      sortOption = { numReviews: -1 };
    }

    const total = await Product.countDocuments(query);
    // No populate() here: list/search responses don't include seller info,
    // and skipping the join keeps the catalog endpoint fast. The single
    // product endpoint still populates the seller.
    const products = await Product.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean();

    res.set('Cache-Control', 'public, max-age=30');
    res.json({
      success: true,
      total,
      page,
      pages: Math.ceil(total / limit),
      count: products.length,
      products,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all distinct categories with product counts
// @route   GET /api/products/categories
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categoriesWithCount = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          sampleImage: { $first: { $arrayElemAt: ['$images', 0] } },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const formatted = categoriesWithCount.map((c) => ({
      name: c._id,
      count: c.count,
      image: c.sampleImage,
    }));

    res.set('Cache-Control', 'public, max-age=60');
    res.json({ success: true, categories: formatted });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = async (req, res) => {
  try {
    const products = await Product.find({ isFeatured: true }).limit(8).lean();
    res.set('Cache-Control', 'public, max-age=30');
    res.json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Fetch single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const product = await Product.findById(req.params.id).populate('user', 'name email avatar').lean();
    if (product) {
      res.json({ success: true, product });
    } else {
      res.status(404).json({ success: false, message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Invalid product ID or error occurred' });
  }
};

// @desc    Create / Add a new product
// @route   POST /api/products
// @access  Private (Logged-in user can sell/add products)
const createProduct = async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      discountPrice,
      category,
      brand,
      stock,
      images,
      specs,
      isFeatured,
    } = req.body;

    if (!title || !description || price === undefined || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, price, and category',
      });
    }

    const numPrice = Number(price);
    if (isNaN(numPrice) || numPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a non-negative number',
      });
    }

    const numDiscount = discountPrice !== undefined ? Number(discountPrice) : 0;
    if (isNaN(numDiscount) || numDiscount < 0) {
      return res.status(400).json({
        success: false,
        message: 'Discount price must be a non-negative number',
      });
    }

    const numStock = stock !== undefined ? Number(stock) : 10;
    if (isNaN(numStock) || numStock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock must be a non-negative number',
      });
    }

    const safeTitle = String(title).slice(0, 200).trim();
    const safeDesc = String(description).slice(0, 5000).trim();
    const safeCategory = String(category).slice(0, 100).trim();
    const safeBrand = brand ? String(brand).slice(0, 100).trim() : 'Nexus Originals';

    const defaultImages =
      Array.isArray(images) && images.length > 0
        ? images.slice(0, 10).map((img) => String(img).trim())
        : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'];

    const safeSpecs = Array.isArray(specs)
      ? specs.slice(0, 20).map((s) => ({
          key: String(s.key || '').slice(0, 50),
          value: String(s.value || '').slice(0, 100),
        }))
      : [];

    const product = new Product({
      user: req.user._id,
      title: safeTitle,
      description: safeDesc,
      price: numPrice,
      discountPrice: numDiscount,
      category: safeCategory,
      brand: safeBrand,
      stock: Math.floor(numStock),
      images: defaultImages,
      specs: safeSpecs,
      isFeatured: Boolean(isFeatured),
    });

    const savedProduct = await product.save();
    res.status(201).json({
      success: true,
      message: 'Product added to catalog successfully!',
      product: savedProduct,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private (Owner or Admin)
const updateProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check ownership or admin
    if (product.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this product',
      });
    }

    const {
      title,
      description,
      price,
      discountPrice,
      category,
      brand,
      stock,
      images,
      specs,
      isFeatured,
    } = req.body;

    if (title !== undefined) product.title = String(title).slice(0, 200).trim();
    if (description !== undefined) product.description = String(description).slice(0, 5000).trim();

    if (price !== undefined) {
      const p = Number(price);
      if (isNaN(p) || p < 0) {
        return res.status(400).json({ success: false, message: 'Price must be a non-negative number' });
      }
      product.price = p;
    }

    if (discountPrice !== undefined) {
      const dp = Number(discountPrice);
      if (isNaN(dp) || dp < 0) {
        return res.status(400).json({ success: false, message: 'Discount price must be a non-negative number' });
      }
      product.discountPrice = dp;
    }

    if (category !== undefined) product.category = String(category).slice(0, 100).trim();
    if (brand !== undefined) product.brand = String(brand).slice(0, 100).trim();

    if (stock !== undefined) {
      const s = Number(stock);
      if (isNaN(s) || s < 0) {
        return res.status(400).json({ success: false, message: 'Stock must be a non-negative number' });
      }
      product.stock = Math.floor(s);
    }

    if (Array.isArray(images) && images.length > 0) {
      product.images = images.slice(0, 10).map((img) => String(img).trim());
    }

    if (Array.isArray(specs)) {
      product.specs = specs.slice(0, 20).map((s) => ({
        key: String(s.key || '').slice(0, 50),
        value: String(s.value || '').slice(0, 100),
      }));
    }

    if (isFeatured !== undefined) {
      product.isFeatured = Boolean(isFeatured);
    }

    const updatedProduct = await product.save();
    res.json({
      success: true,
      message: 'Product updated successfully',
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private (Owner or Admin)
const deleteProduct = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Check ownership or admin
    if (product.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this product',
      });
    }

    await product.deleteOne();
    res.json({ success: true, message: 'Product removed from catalog' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new review for a product
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid product ID format' });
    }

    const { rating, comment } = req.body;
    const numRating = Number(rating);

    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5',
      });
    }

    const safeComment = comment ? String(comment).slice(0, 1000).trim() : '';

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const alreadyReviewed = product.reviews.find(
      (r) => r.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this product',
      });
    }

    const review = {
      name: req.user.name,
      rating: numRating,
      comment: safeComment,
      user: req.user._id,
    };

    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating =
      product.reviews.reduce((acc, item) => item.rating + acc, 0) /
      product.reviews.length;

    await product.save();
    res.status(201).json({ success: true, message: 'Review added successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getCategories,
  getFeaturedProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};
