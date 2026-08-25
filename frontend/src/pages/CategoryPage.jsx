import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, Newspaper, Clock, ChevronRight, ChevronLeft, Eye } from 'lucide-react';
import { newsApi } from '../api/newsApi';
import AdRender from '../components/ads/AdRender';

const CategoryPage = () => {
  const { slug } = useParams();
  const [news, setNews] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language === 'am';

  // Helper to get translated category name
  const getCategoryName = () => {
    // Try to get translation using slug (handling both underscore and hyphen)
    const key = slug?.replace('-', '_');
    const translated = t(`categories.${key}`);
    const hyphenated = t(`categories.${slug}`);
    
    // If translation exists and is different from key/fallback, use it
    if (isAmharic && translated && translated !== `categories.${key}`) return translated;
    if (isAmharic && hyphenated && hyphenated !== `categories.${slug}`) return hyphenated;
    
    return category?.name || slug?.replace('-', ' ');
  };

  // Helper to get translated description
  const getCategoryDescription = () => {
    if (isAmharic) {
      const descKey = `category_descriptions.${slug}`;
      const translatedDesc = t(descKey);
      if (translatedDesc && translatedDesc !== descKey) return translatedDesc;
    }
    return category?.description;
  };

  useEffect(() => {
    if (slug) {
      setPage(0);
      fetchCategoryInfo();
    }
  }, [slug]);

  useEffect(() => {
    if (slug) {
      fetchCategoryNews();
      window.scrollTo(0, 0);
    }
  }, [slug, page]);

  const fetchCategoryInfo = async () => {
    try {
      const response = await fetch(`/api/v1/categories/${slug}`);
      if (response.ok) {
        const data = await response.json();
        setCategory(data);
      }
    } catch (err) {
      console.error('Failed to load category info:', err);
    }
  };

  const fetchCategoryNews = async () => {
    try {
      setLoading(true);
      const response = await newsApi.getNewsByCategory(slug, { page, size: 12 });
      setNews(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError('Failed to load news for this category');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now - date) / (1000 * 60 * 60));
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  // Category color mapping
  const getCategoryColor = (categorySlug) => {
    const colors = {
      politics: 'bg-blue-900',
      economy: 'bg-green-700',
      sports: 'bg-orange-600',
      education: 'bg-purple-700',
      international: 'bg-red-700',
      health: 'bg-teal-600',
      technology: 'bg-indigo-600',
      entertainment: 'bg-pink-600',
    };
    return colors[categorySlug] || 'bg-blue-900';
  };

  if (loading && page === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-900 mx-auto mb-4" />
          <p className="text-neutral-500">Loading articles...</p>
        </div>
      </div>
    );
  }

  const featuredNews = news[0];
  const gridNews = news.slice(1);



  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Category Header */}
      <section className={`${getCategoryColor(slug)} text-white`}>
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <div className="flex items-center text-sm text-white/70 mb-4">
            <Link to="/" className="hover:text-white">{t('nav.home')}</Link>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-white font-medium capitalize">{getCategoryName()}</span>
          </div>
          
          <h1 className="font-serif text-4xl lg:text-5xl font-bold capitalize">
            {getCategoryName()}
          </h1>
          {(category?.description || isAmharic) && (
            <p className="mt-2 text-white/80 text-lg max-w-2xl">
              {getCategoryDescription()}
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        {error ? (
          <div className="text-center py-12 bg-white rounded-xl">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              onClick={fetchCategoryNews} 
              className="px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800"
            >
              Try Again
            </button>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl">
            <Newspaper className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="font-serif text-2xl font-bold text-neutral-900 mb-2">No Articles Yet</h2>
            <p className="text-neutral-500 mb-6">There are no news articles in this category yet.</p>
            <Link 
              to="/" 
              className="px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800"
            >
              Return to Homepage
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-8">
            {/* Main Content */}
            <div className="col-span-12 lg:col-span-8">
              {/* Featured Article */}
              {featuredNews && (
                <article className="mb-8 group">
                  <Link to={`/news/${featuredNews.slug}`}>
                    <div className="aspect-[16/9] overflow-hidden rounded-xl mb-4">
                      {featuredNews.coverImage ? (
                        <img
                          src={featuredNews.coverImage}
                          alt={featuredNews.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="w-full h-full bg-neutral-200 flex items-center justify-center">
                          <Newspaper className="w-16 h-16 text-neutral-400" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mb-2">
                      {featuredNews.isBreaking && (
                        <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold uppercase rounded">
                          Breaking
                        </span>
                      )}
                      <span className="text-sm text-neutral-500 flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatTimeAgo(featuredNews.publishedAt)}
                      </span>
                    </div>
                    <h2 className="font-serif text-2xl lg:text-3xl font-bold text-neutral-900 group-hover:text-blue-800 transition-colors mb-2">
                      {featuredNews.title}
                    </h2>
                    <p className="text-neutral-600 text-lg line-clamp-2">{featuredNews.excerpt}</p>
                  </Link>
                </article>
              )}

              {/* Ad */}
              <div className="mb-8">
                <AdRender zone="IN_FEED" />
              </div>

              {/* News Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {gridNews.map((item) => (
                  <article 
                    key={item.id} 
                    className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
                  >
                    <Link to={`/news/${item.slug}`}>
                      <div className="relative aspect-[16/10] overflow-hidden">
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-neutral-200 flex items-center justify-center">
                            <Newspaper className="w-10 h-10 text-neutral-400" />
                          </div>
                        )}
                        {item.isBreaking && (
                          <span className="absolute top-3 left-3 px-2 py-1 bg-red-600 text-white text-xs font-bold uppercase rounded">
                            Breaking
                          </span>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="font-serif font-bold text-lg text-neutral-900 group-hover:text-blue-800 transition-colors line-clamp-2 mb-2">
                          {item.title}
                        </h3>
                        <p className="text-neutral-500 text-sm line-clamp-2 mb-3">
                          {item.excerpt}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-neutral-400">
                          <span className="flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            {formatTimeAgo(item.publishedAt)}
                          </span>
                          {item.viewCount > 0 && (
                            <span className="flex items-center">
                              <Eye className="w-3.5 h-3.5 mr-1" />
                              {item.viewCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-10">
                  <button
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="flex items-center px-5 py-2.5 border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>
                  <span className="text-neutral-600 font-medium">
                    Page {page + 1} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="flex items-center px-5 py-2.5 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="col-span-12 lg:col-span-4 space-y-6">
              <AdRender zone="SIDEBAR_SKYSCRAPER" />
              <AdRender zone="SIDEBAR" />
            </aside>
          </div>
        )}
      </section>
    </div>
  );
};

export default CategoryPage;
