const express = require('express');
const rateLimit = require('express-rate-limit');
const sanitizeHtml = require('sanitize-html');

const router = express.Router();

const translationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many translation requests. Please try again shortly.' },
});

const allowedTargets = new Set(['en', 'fr', 'rw']);

router.post('/', translationLimiter, async (req, res, next) => {
  try {
    const { texts, target } = req.body || {};
    if (!Array.isArray(texts) || texts.length < 1 || texts.length > 10) {
      return res.status(400).json({ success: false, message: 'Provide between 1 and 10 text fields.' });
    }
    if (!allowedTargets.has(target)) {
      return res.status(400).json({ success: false, message: 'Unsupported target language.' });
    }
    if (texts.some((item) => !item || typeof item.text !== 'string' || !['text', 'html'].includes(item.format))) {
      return res.status(400).json({ success: false, message: 'Each text field must include text and a valid format.' });
    }
    const totalLength = texts.reduce((total, item) => total + item.text.length, 0);
    if (totalLength > 30000) {
      return res.status(413).json({ success: false, message: 'The content is too long to translate in one request.' });
    }
    const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ success: false, message: 'Google Translation is not configured.' });
    }

    const translated = new Array(texts.length);
    for (const format of ['text', 'html']) {
      const group = texts
        .map((item, index) => ({ ...item, index }))
        .filter((item) => item.format === format);
      if (!group.length) continue;
      const response = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: group.map((item) => item.text), target, format }),
      });
      const result = await response.json();
      const translations = result.data?.translations || [];
      if (!response.ok || translations.length !== group.length) {
        return res.status(502).json({ success: false, message: 'Google could not translate this content right now.' });
      }
      group.forEach((item, index) => { translated[item.index] = translations[index].translatedText || ''; });
    }
    res.json({
      success: true,
      data: translated.map((translatedText, index) => {
        return texts[index].format === 'html'
          ? sanitizeHtml(translatedText)
          : sanitizeHtml(translatedText, { allowedTags: [], allowedAttributes: {} });
      }),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
