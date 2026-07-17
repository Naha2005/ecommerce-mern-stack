import express from 'express';
import jwt from 'jsonwebtoken';
import { dbManager } from '../models/dbManager.js';
import { getPersonalizedRecommendations } from '../utils/recommendationEngine.js';
import { rankSmartSearch } from '../utils/analyticsEngine.js';

const router = express.Router();

// Optional Auth Helper for Chatbot to know user details
const getChatUser = async (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretjwtkey12345!');
      return await dbManager.findUserById(decoded.id);
    } catch (err) {
      // Gracefully ignore and treat as guest
    }
  }
  return null;
};

// @desc    Process conversational chat prompts
// @route   POST /api/chatbot
// @access  Public (Optional Authentication)
router.post('/', async (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== 'string') {
    return res.status(400).json({ reply: 'Please provide a valid text message.' });
  }

  const query = message.toLowerCase().trim();
  const user = await getChatUser(req);

  try {
    let reply = '';
    let products = null;

    // 1. GREETINGS INTENT
    if (query === 'hi' || query === 'hello' || query === 'hey' || query.startsWith('greet')) {
      const name = user ? `, ${user.name.split(' ')[0]}` : '';
      reply = `Hello${name}! I am your AI Shopping Assistant. I can help you search for products, suggest recommendations, trace your order status, or answer questions about our shipping and return policies. What can I do for you today?`;
    }

    // 2. ORDER HISTORY / TRACKING INTENT
    else if (query.includes('order') || query.includes('track') || query.includes('status') || query.includes('shipment')) {
      if (!user) {
        reply = 'You must be signed in to check your order status. Please log in using the "Sign In" button in the navigation bar first, and then I will happily fetch your order records!';
      } else {
        const orders = await dbManager.findOrdersByUserId(user._id.toString());
        if (orders.length === 0) {
          reply = `Hi ${user.name.split(' ')[0]}, I couldn't find any orders placed under your account yet. If you just placed an order, please allow a few moments for processing.`;
        } else {
          const latestOrder = orders[0];
          const date = new Date(latestOrder.createdAt).toLocaleDateString();
          reply = `Here is the status of your most recent order:\n\n` +
                  `📦 **Order ID:** ${latestOrder._id}\n` +
                  `📅 **Date:** ${date}\n` +
                  `💰 **Total:** $${latestOrder.totalPrice.toFixed(2)}\n` +
                  `💳 **Payment Status:** ${latestOrder.isPaid ? 'Paid ✅' : 'Pending ⏳'}\n` +
                  `🚚 **Delivery Status:** ${latestOrder.isDelivered ? 'Delivered 🚀' : 'Processing/Shipping 📦'}\n\n` +
                  `Is there anything else regarding your orders I can help with?`;
        }
      }
    }

    // 3. RECOMMENDATIONS INTENT
    else if (query.includes('recommend') || query.includes('suggest') || query.includes('for me') || query.includes('profile') || query.includes('interest')) {
      if (user) {
        const recs = await getPersonalizedRecommendations(user, 3);
        products = recs;
        reply = `Hi ${user.name.split(' ')[0]}, based on your browsing interests and purchase history, I compiled some personalized product matches for you:`;
      } else {
        const allProds = await dbManager.findProducts({});
        const popular = [...allProds].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 3);
        products = popular;
        reply = 'Here are some overall popular tech releases highly rated by our customers. Sign in to get personalized recommendations tailored to your interests!';
      }
    }

    // 4. POLICIES & FAQ INTENTS
    else if (query.includes('return') || query.includes('refund') || query.includes('warranty')) {
      reply = 'We offer a **30-day hassle-free return policy** on all unopened products. Simply pack the item in its original box and print a return label from your order page. Refunds are processed to your original payment method within 3-5 business days.';
    }
    else if (query.includes('shipping') || query.includes('delivery rate') || query.includes('deliver cost')) {
      reply = 'We offer **free standard shipping on all orders over $100**. For orders under $100, shipping is a flat rate of $10. Standard delivery typically takes 3-5 business days depending on your location.';
    }
    else if (query.includes('payment') || query.includes('stripe') || query.includes('pay') || query.includes('credit card')) {
      reply = 'We support secure credit card payments integrated directly through **Stripe** checkout. We accept Visa, Mastercard, American Express, and Discover cards.';
    }

    // 5. PRODUCT SEARCH INTENT (Fallback search query match)
    else {
      // Try to clean keywords. E.g. "show gaming mouse" -> "gaming mouse"
      let cleanQuery = query
        .replace('show', '')
        .replace('find', '')
        .replace('search', '')
        .replace('buy', '')
        .replace('me', '')
        .replace('look for', '')
        .trim();

      if (cleanQuery.length > 1) {
        const allProducts = await dbManager.findProducts({});
        const matches = rankSmartSearch(allProducts, cleanQuery);

        if (matches.length > 0) {
          products = matches.slice(0, 3);
          reply = `I ran a query in our inventory and found ${matches.length} matches for "${cleanQuery}". Here are the top suggestions:`;
        } else {
          reply = `I couldn't find any products in our catalog matching "${cleanQuery}". Try checking the spelling or searching for a category like "Audio", "Wearables", "Accessories", or "Office"!`;
        }
      } else {
        // Fallback default response
        reply = `I'm not sure how to answer that. I can assist you with:\n` +
                `- **Searching catalog** (e.g. "Show keyboards" or "Find headset")\n` +
                `- **Recommendations** (e.g. "Recommend products for me")\n` +
                `- **Checking order status** (e.g. "Track my order")\n` +
                `- **Policy FAQs** (e.g. "What is your return policy?")`;
      }
    }

    res.json({ reply, products });
  } catch (error) {
    res.status(500).json({ reply: 'Sorry, I encountered an internal processing error: ' + error.message });
  }
});

export default router;
