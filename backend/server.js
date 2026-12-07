require('dotenv').config();
const app = require('./src/app');
const { publishDueScheduled } = require('./src/models/newsModel');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

const publishScheduledNews = () => {
  publishDueScheduled().catch((err) => {
    console.error('Scheduled article publishing failed:', err.message);
  });
};

publishScheduledNews();
setInterval(publishScheduledNews, 60 * 1000).unref();
