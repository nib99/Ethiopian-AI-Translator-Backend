// MongoDB Models
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  name: String,
  credits: { type: Number, default: 50 },
  tier: { type: String, enum: ['free', 'pro'], default: 'free' },
  createdAt: { type: Date, default: Date.now }
});

const translationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sourceText: String,
  translatedText: String,
  sourceLang: String,
  targetLang: String,
  createdAt: { type: Date, default: Date.now }
});

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  amount: Number,
  creditsAdded: Number,
  plan: String,
  stripePaymentId: String,
  status: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  User: mongoose.model('User', userSchema),
  Translation: mongoose.model('Translation', translationSchema),
  Payment: mongoose.model('Payment', paymentSchema)
};
