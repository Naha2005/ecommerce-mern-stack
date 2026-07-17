import express from 'express';
import { dbManager } from '../models/dbManager.js';
import { protect, admin } from '../middleware/auth.js';
import { getTrendingProducts, segmentCustomer } from '../utils/analyticsEngine.js';

const router = express.Router();

// @desc    Get trending products calculated by sales/views velocity
// @route   GET /api/analytics/trending
// @access  Public
router.get('/trending', async (req, res) => {
  try {
    const products = await dbManager.findProducts({});
    const trending = getTrendingProducts(products, 5);
    res.json(trending);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Calculate customer segments for CRM analytics dashboard
// @route   GET /api/analytics/customer-segmentation
// @access  Private/Admin
router.get('/customer-segmentation', protect, admin, async (req, res) => {
  try {
    const users = await dbManager.findAllUsers();
    const orders = await dbManager.findAllOrders();
    const products = await dbManager.findProducts({});

    // Calculate segments for all users and compile statistics
    const userSegments = [];
    const segmentCounts = {
      'Premium Tech Adopter': 0,
      'Smart Value Shopper': 0,
      'Tech Gamer': 0,
      'Health & Fitness Enthusiast': 0,
      'Productivity Professional': 0,
      'General Explorer': 0,
    };

    for (const u of users) {
      const userOrders = orders.filter(o => {
        const orderUserId = typeof o.user === 'object' ? o.user._id.toString() : o.user.toString();
        return orderUserId === u._id.toString();
      });

      const segment = segmentCustomer(u, userOrders, products);
      
      // Update database record dynamically to reflect calculated analytics segment
      await dbManager.updateUserSegment(u._id.toString(), segment);

      segmentCounts[segment] = (segmentCounts[segment] || 0) + 1;
      
      userSegments.push({
        _id: u._id,
        name: u.name,
        email: u.email,
        segment,
        ordersCount: userOrders.length,
        totalSpent: userOrders.filter(o => o.isPaid).reduce((acc, o) => acc + o.totalPrice, 0),
      });
    }

    res.json({
      summary: segmentCounts,
      users: userSegments,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
