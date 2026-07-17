import express from 'express';
import jwt from 'jsonwebtoken';
import { dbManager } from '../models/dbManager.js';
import { protect, admin } from '../middleware/auth.js';
import { getSimilarProducts, getPersonalizedRecommendations } from '../utils/recommendationEngine.js';
import { rankSmartSearch, analyzeSentiment } from '../utils/analyticsEngine.js';

const router = express.Router();

// @desc    Get all products with search & filter parameters
// @route   GET /api/products
// @access  Public
router.get('/', async (req, res) => {
  try {
    const category = req.query.category ? { category: req.query.category } : {};
    const tag = req.query.tag ? { tags: req.query.tag } : {};

    const minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : Infinity;
    const priceFilter = { price: { $gte: minPrice, $lte: maxPrice } };

    const filter = { ...category, ...tag, ...priceFilter };

    let products = await dbManager.findProducts(filter);

    if (req.query.keyword) {
      products = rankSmartSearch(products, req.query.keyword);
    }
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get personalized product recommendations
// @route   GET /api/products/recommendations/personalized
// @access  Public (Optional auth)
router.get('/recommendations/personalized', async (req, res) => {
  try {
    let user = null;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey12345!');
        user = await dbManager.findUserById(decoded.id);
      } catch (err) {
        console.warn('JWT verify failed on recommendations route, continuing as guest.');
      }
    }

    if (user) {
      const recommendations = await getPersonalizedRecommendations(user);
      res.json(recommendations);
    } else {
      // Fallback for guests: Top Rated products
      const allProducts = await dbManager.findProducts({});
      const fallback = [...allProducts]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 6);
      res.json(fallback);
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get similar product recommendations
// @route   GET /api/products/:id/similar
// @access  Public
router.get('/:id/similar', async (req, res) => {
  try {
    const products = await getSimilarProducts(req.params.id);
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get autocomplete suggestions for search bar
// @route   GET /api/products/autocomplete
// @access  Public
router.get('/autocomplete', async (req, res) => {
  try {
    const query = req.query.query ? req.query.query.toLowerCase().trim() : '';
    if (!query) {
      return res.json({ suggestions: [] });
    }
    const products = await dbManager.findProducts({});
    const matchingProducts = products.filter(
      p => p.name.toLowerCase().includes(query) || 
           p.brand.toLowerCase().includes(query) ||
           p.tags.some(t => t.toLowerCase().includes(query))
    );
    
    const suggestions = new Set();
    matchingProducts.forEach(p => {
      if (p.name.toLowerCase().includes(query)) suggestions.add(p.name);
      else if (p.brand.toLowerCase().includes(query)) suggestions.add(p.brand);
    });
    res.json({ suggestions: Array.from(suggestions).slice(0, 6) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get a single product
// @route   GET /api/products/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const product = await dbManager.findProductById(req.params.id);

    if (product) {
      // Record product view event metrics
      await dbManager.incrementProductViews(req.params.id);
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
router.post('/', protect, admin, async (req, res) => {
  const { name, price, description, imageUrl, brand, category, countInStock, tags } = req.body;

  try {
    const createdProduct = await dbManager.createProduct({
      name,
      price: Number(price),
      description,
      imageUrl,
      brand,
      category,
      countInStock: Number(countInStock),
      tags: tags || [],
      user: req.user._id,
    });

    res.status(201).json(createdProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
router.put('/:id', protect, admin, async (req, res) => {
  const { name, price, description, imageUrl, brand, category, countInStock, tags } = req.body;

  try {
    const product = await dbManager.findProductById(req.params.id);

    if (product) {
      const updatedFields = {
        name: name || product.name,
        price: price === undefined ? product.price : Number(price),
        description: description || product.description,
        imageUrl: imageUrl || product.imageUrl,
        brand: brand || product.brand,
        category: category || product.category,
        countInStock: countInStock === undefined ? product.countInStock : Number(countInStock),
        tags: tags || product.tags,
      };

      const updated = await dbManager.updateProduct(req.params.id, updatedFields);
      res.json(updated);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    const product = await dbManager.findProductById(req.params.id);

    if (product) {
      await dbManager.deleteProduct(req.params.id);
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
router.post('/:id/reviews', protect, async (req, res) => {
  const { rating, comment } = req.body;

  try {
    const product = await dbManager.findProductById(req.params.id);

    if (product) {
      const sentimentData = analyzeSentiment(comment);
      const review = {
        name: req.user.name,
        rating: Number(rating),
        comment,
        user: req.user._id.toString(),
        sentiment: sentimentData.sentiment,
        sentimentScore: sentimentData.score,
      };

      await dbManager.addProductReview(req.params.id, review);
      res.status(201).json({ message: 'Review added' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
