// Payment Processing - Stripe Integration
const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('./models').User;
const Payment = require('./models').Payment;

router.post('/create-intent', async (req, res) => {
  try {
    const { amount, userId, plan } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: 'usd',
      metadata: { userId: userId.toString(), plan }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/confirm', async (req, res) => {
  try {
    const { paymentIntentId, userId, plan, creditsToAdd } = req.body;
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== 'succeeded') return res.status(400).json({ error: 'Payment not completed' });

    const user = await User.findById(userId);
    user.credits += creditsToAdd;
    user.tier = plan === 'pro' ? 'pro' : 'free';
    await user.save();

    const payment = new Payment({ userId, amount: paymentIntent.amount / 100, creditsAdded: creditsToAdd, plan, stripePaymentId: paymentIntentId, status: 'completed' });
    await payment.save();

    res.json({ success: true, creditsAdded: creditsToAdd, creditsTotal: user.credits });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
