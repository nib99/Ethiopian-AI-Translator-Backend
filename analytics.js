// Analytics & Reporting
const express = require('express');
const router = express.Router();
const User = require('./models').User;
const Translation = require('./models').Translation;
const Payment = require('./models').Payment;

router.get('/user/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const translations = await Translation.countDocuments({ userId: req.params.userId });
    const payments = await Payment.find({ userId: req.params.userId });
    const totalSpent = payments.reduce((sum, p) => sum + p.amount, 0);

    res.json({
      userId: user._id,
      email: user.email,
      tier: user.tier,
      creditsRemaining: user.credits,
      translationsUsed: translations,
      totalSpent: totalSpent.toFixed(2)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/admin/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const premiumUsers = await User.countDocuments({ tier: 'pro' });
    const totalTranslations = await Translation.countDocuments();
    const totalRevenue = await Payment.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]);

    res.json({
      totalUsers,
      premiumUsers,
      totalTranslations,
      totalRevenue: totalRevenue[0]?.total || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
