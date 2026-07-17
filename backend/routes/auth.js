import express from 'express';
import jwt from 'jsonwebtoken';
import { dbManager } from '../models/dbManager.js';
// NEW CODE START
import { protect, admin } from '../middleware/auth.js';
// NEW CODE END

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretjwtkey12345!', {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await dbManager.findUserByEmail(email);

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await dbManager.createUser({
      name,
      email,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await dbManager.findUserByEmail(email);

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await dbManager.findUserById(req.user._id.toString());

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: user.isAdmin,
        recentlyViewed: user.recentlyViewed,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Record product view for recommendations
// @route   POST /api/auth/view-product
// @access  Private
router.post('/view-product', protect, async (req, res) => {
  const { productId } = req.body;

  try {
    const user = await dbManager.findUserById(req.user._id.toString());

    if (user) {
      await dbManager.saveUserRecentlyViewed(req.user._id.toString(), productId);
      const updatedUser = await dbManager.findUserById(req.user._id.toString());
      res.json({ message: 'Product view recorded', history: updatedUser.recentlyViewed });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// NEW CODE START
// @desc    Get user wishlist
// @route   GET /api/auth/wishlist
// @access  Private
router.get('/wishlist', protect, async (req, res) => {
  try {
    const wishlist = await dbManager.getUserWishlist(req.user._id.toString());
    res.json(wishlist);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add product to wishlist
// @route   POST /api/auth/wishlist
// @access  Private
router.post('/wishlist', protect, async (req, res) => {
  const { productId } = req.body;
  try {
    await dbManager.addToWishlist(req.user._id.toString(), productId);
    const wishlist = await dbManager.getUserWishlist(req.user._id.toString());
    res.json({ message: 'Product added to wishlist', wishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Remove product from wishlist
// @route   DELETE /api/auth/wishlist/:productId
// @access  Private
router.delete('/wishlist/:productId', protect, async (req, res) => {
  try {
    await dbManager.removeFromWishlist(req.user._id.toString(), req.params.productId);
    const wishlist = await dbManager.getUserWishlist(req.user._id.toString());
    res.json({ message: 'Product removed from wishlist', wishlist });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get user saved cart
// @route   GET /api/auth/cart
// @access  Private
router.get('/cart', protect, async (req, res) => {
  try {
    const cart = await dbManager.getUserCart(req.user._id.toString());
    res.json(cart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Save user cart
// @route   PUT /api/auth/cart
// @access  Private
router.put('/cart', protect, async (req, res) => {
  const { cartItems } = req.body;
  try {
    await dbManager.saveUserCart(req.user._id.toString(), cartItems);
    res.json({ message: 'Cart saved successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all users for admin
// @route   GET /api/auth/users
// @access  Private/Admin
router.get('/users', protect, admin, async (req, res) => {
  try {
    const users = await dbManager.findAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// NEW CODE END

export default router;
