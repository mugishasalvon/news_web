import { useState, useEffect } from 'react';
import api from '../../services/api';
import FeaturedSection from '../../components/news/FeaturedSection';
import NewsGrid from '../../components/news/NewsGrid';
import Recommended from '../../components/sidebar/Recommended';
import Trending from '../../components/sidebar/Trending';

const Home = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const sidebarSections = sections.filter(
    (section) => ['trending', 'recommended'].includes(section.section_key) && section.articles?.length
  );
  const mainSections = sections.filter(
    (section) => !['trending', 'recommended'].includes(section.section_key) && section.articles?.length
  );

  useEffect(() => {
    api.get('/homepage')
      .then((response) => setSections(response.data.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load homepage'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="animate-pulse h-96 bg-gray-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {error && <p role="alert" className="mt-6 text-sm text-red-600">{error}</p>}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className={`space-y-10 ${sidebarSections.length ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
          {mainSections.map((section) => {
            let content;
            if (section.section_key === 'featured') {
              content = <FeaturedSection articles={section.articles} />;
            } else {
              content = <NewsGrid articles={section.articles} />;
            }
            return (
              <section key={section.id}>
                <h2 className="mb-4 text-xl font-bold text-slate-900">{section.title}</h2>
                {content}
              </section>
            );
          })}
        </div>
        {sidebarSections.length > 0 && (
          <aside className="space-y-8 lg:col-span-4" aria-label="Trending and recommended news">
            {sidebarSections.map((section) => (
              <section key={section.id} className="rounded-xl border border-gray-200 bg-white p-5">
                {section.section_key === 'trending' ? (
                  <Trending articles={section.articles} title={section.title} />
                ) : (
                  <Recommended articles={section.articles} title={section.title} />
                )}
              </section>
            ))}
          </aside>
        )}
        {!sections.some((section) => section.articles?.length) && !error && !loading && (
          <p className="py-12 text-center text-gray-500">No homepage articles are available.</p>
        )}
      </div>
    </div>
  );
};

export default Home;
