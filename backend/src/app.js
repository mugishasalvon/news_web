const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');

const errorHandler = require('./middleware/errorHandler');
const { generateCsrfToken } = require('./middleware/csrf');
const healthRoute = require('./routes/healthRoute');
const authRoutes = require('./routes/authRoutes');
const { authorRouter } = authRoutes;
const newsRoutes = require('./routes/newsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const authorRoutes = require('./routes/authorRoutes');
const tagRoutes = require('./routes/tagRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const storyRoutes = require('./routes/storyRoutes');
const seasonRoutes = require('./routes/seasonRoutes');
const episodeRoutes = require('./routes/episodeRoutes');
const commentRoutes = require('./routes/commentRoutes');
const adRoutes = require('./routes/adRoutes');
const searchRoutes = require('./routes/searchRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const breakingRoutes = require('./routes/breakingRoutes');
const homepageRoutes = require('./routes/homepageRoutes');
const translationRoutes = require('./routes/translationRoutes');

const app = express();

app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(cookieParser());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Set CSRF cookie on API responses so frontend can read it for mutations
app.use('/api', (req, res, next) => {
  const token = generateCsrfToken();
  res.cookie('csrf_token', token, {
    path: '/',
    sameSite: 'Strict',
    secure: process.env.NODE_ENV === 'production',
    httpOnly: false,
  });
  next();
});
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/health', healthRoute);

app.use('/api/admin/auth', authRoutes);
app.use('/api/authors/auth', authorRouter);
app.use('/api/news', newsRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/authors', authorRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/admin/stories', storyRoutes);
app.use('/api/admin/seasons', seasonRoutes);
app.use('/api/admin/episodes', episodeRoutes);
app.use('/api/admin/media', mediaRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/admin/ads', adRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/admin/dashboard', dashboardRoutes);
app.use('/api/admin/analytics', analyticsRoutes);
app.use('/api/admin/settings', settingsRoutes);
app.use('/api/admin/breaking', breakingRoutes);
app.use('/api/homepage', homepageRoutes.publicRouter);
app.use('/api/admin/homepage', homepageRoutes.adminRouter);
app.use('/api/translate', translationRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

app.use(errorHandler);

module.exports = app;
