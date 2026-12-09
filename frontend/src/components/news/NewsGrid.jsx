import NewsCard from './NewsCard';

const NewsGrid = ({ articles, className = '' }) => {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-6 ${className}`}>
      {articles.map((article) => (
        <NewsCard key={article.id} article={article} />
      ))}
    </div>
  );
};

export default NewsGrid;
