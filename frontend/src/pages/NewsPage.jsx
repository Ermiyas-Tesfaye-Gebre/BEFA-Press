import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, Newspaper, Clock, Filter } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { newsApi } from '../api/newsApi';
import { getLocalizedCategoryName } from '../utils/categoryI18n';

const NewsPage = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [news, setNews] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '0'));
  const [totalPages, setTotalPages] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    fetchNews();
    fetchCategories();
  }, [page, selectedCategory]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const params = { page, size: 12 };
      if (selectedCategory) {
        params.category = selectedCategory;
      }
      const response = await newsApi.getNews(params);
      setNews(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError('Failed to load news');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/v1/categories');
      const data = await response.json();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setPage(0);
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    setSearchParams(params);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading && page === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="bg-white border-b">
          <div className="container-fluid py-8 space-y-4">
            <div className="skeleton h-8 w-44" />
            <div className="skeleton h-4 w-80 max-w-full" />
            <div className="flex gap-2 overflow-hidden">
              <div className="skeleton h-10 w-20 rounded-full flex-shrink-0" />
              <div className="skeleton h-10 w-24 rounded-full flex-shrink-0" />
              <div className="skeleton h-10 w-28 rounded-full flex-shrink-0" />
            </div>
          </div>
        </div>
        <div className="container-fluid py-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm">
              <div className="skeleton h-48 w-full rounded-none" />
              <div className="p-4 space-y-2.5">
                <div className="skeleton h-5 w-full" />
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-24" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <section className="bg-white border-b">
        <div className="container-fluid py-8">
          <div className="flex items-center space-x-3 mb-4">
            <Newspaper className="w-8 h-8 text-primary-600" />
            <h1 className="font-display font-bold text-3xl text-neutral-900">
              All News
            </h1>
          </div>
          <p className="text-neutral-600 max-w-2xl mb-6">
            Stay informed with the latest news and updates from Ethiopia and around the world.
          </p>

          {/* Category Filter */}
          <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-2">
            <Filter className="w-4 h-4 text-neutral-500 flex-shrink-0" />
            <button
              type="button"
              onClick={() => handleCategoryChange('')}
              className={`min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                !selectedCategory 
                  ? 'bg-primary-600 text-white shadow-sm' 
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {t('categoryPage.all')}
            </button>
            {categories.map((cat) => (
              <button
                type="button"
                key={cat.id}
                onClick={() => handleCategoryChange(cat.slug)}
                className={`min-h-[40px] sm:min-h-[44px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat.slug 
                    ? 'bg-primary-600 text-white shadow-sm' 
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* News Grid */}
      <section className="container-fluid py-8">
        {error ? (
          <div className="text-center py-12">
            <p className="text-red-600 mb-4">{error}</p>
            <button onClick={fetchNews} className="btn btn-primary">
              Try Again
            </button>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <Newspaper className="w-12 h-12 text-neutral-300 mx-auto mb-4" />
            <p className="text-neutral-500">No news articles found.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {news.map((item) => (
                <article key={item.id} className="card group hover:shadow-lg transition-shadow">
                  <div className="relative overflow-hidden">
                    {item.coverImage ? (
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-48 bg-neutral-200 flex items-center justify-center">
                        <Newspaper className="w-12 h-12 text-neutral-400" />
                      </div>
                    )}
                    {item.isBreaking && (
                      <span className="absolute top-2 left-2 px-2 py-1 bg-red-600 text-white text-xs font-bold rounded">
                        BREAKING
                      </span>
                    )}
                    {item.category && (
                      <Link
                        to={`/category/${item.category.slug}`}
                        className="absolute top-2 right-2 category-tag bg-primary-600 text-white"
                      >
                        {item.category.name}
                      </Link>
                    )}
                  </div>
                  <div className="card-body">
                    <Link
                      to={`/news/${item.slug}`}
                      className="font-display font-semibold text-lg text-neutral-900 hover:text-primary-600 transition-colors line-clamp-2 block"
                    >
                      {item.title}
                    </Link>
                    <p className="text-neutral-600 text-sm mt-2 line-clamp-2">
                      {item.excerpt}
                    </p>
                    <div className="flex items-center text-neutral-500 text-xs mt-3">
                      <Clock className="w-3 h-3 mr-1" />
                      <span>{formatDate(item.publishedAt)}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center space-x-2 mt-8">
                <button
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="btn btn-secondary disabled:opacity-50"
                >
                  Previous
                </button>
                <div className="flex items-center space-x-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    const pageNum = page < 3 ? i : page - 2 + i;
                    if (pageNum >= totalPages) return null;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`w-10 h-10 rounded-lg font-medium ${
                          page === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                        }`}
                      >
                        {pageNum + 1}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="btn btn-secondary disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default NewsPage;
