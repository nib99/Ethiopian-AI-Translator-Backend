// Translation API Route
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('./models').User;
const Translation = require('./models').Translation;

function verifyToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
}

router.post('/', verifyToken, async (req, res) => {
  try {
    const { sourceText, sourceLang, targetLang } = req.body;
    if (!sourceText || !sourceLang || !targetLang) return res.status(400).json({ error: 'Missing fields' });

    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.credits < 1) return res.status(402).json({ error: 'Insufficient credits' });

    const translatedText = `[Translation: ${sourceText} (${sourceLang}→${targetLang})]`;
    user.credits -= 1;
    await user.save();

    const translation = new Translation({ userId: user._id, sourceText, translatedText, sourceLang, targetLang });
    await translation.save();

    res.json({ translatedText, creditsRemaining: user.credits });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
