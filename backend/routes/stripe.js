import express from 'express';
import Stripe from 'stripe';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Initialize stripe with the key in env.
// If it's a mock key or missing, we handle it gracefully inside the route handler.
let stripeInstance = null;
try {
  if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('mock')) {
    stripeInstance = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
} catch (error) {
  console.warn('Failed to initialize Stripe client. Running in Mock Mode.', error.message);
}

// @desc    Create Stripe Payment Intent (or mock intent if keys are empty/mocked)
// @route   POST /api/stripe/create-payment-intent
// @access  Private
router.post('/create-payment-intent', protect, async (req, res) => {
  const { amount } = req.body; // Amount in cents

  if (!amount || amount <= 0) {
    return res.status(400).json({ message: 'Invalid payment amount' });
  }

  // Check if we are running in real mode or mock mode
  if (stripeInstance) {
    try {
      const paymentIntent = await stripeInstance.paymentIntents.create({
        amount: Math.round(amount),
        currency: 'usd',
        metadata: { integration_check: 'accept_a_payment' },
      });

      res.status(200).json({
        clientSecret: paymentIntent.client_secret,
        mode: 'stripe',
      });
    } catch (error) {
      console.error('Stripe Payment Intent Error:', error.message);
      res.status(500).json({ message: 'Payment processing failed: ' + error.message });
    }
  } else {
    // Return Mock Payment Intent Details
    console.log(`[Mock Stripe] Creating mock payment intent for ${amount} cents.`);
    res.status(200).json({
      clientSecret: `mock_client_secret_${Math.random().toString(36).substring(7)}`,
      mode: 'mock',
      amount: amount,
    });
  }
});

export default router;
