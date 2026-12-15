import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Loader2, Newspaper, Clock, ChevronRight, ChevronLeft, Eye } from 'lucide-react';
import { newsApi } from '../api/newsApi';
import categoryApi from '../api/categoryApi';
import AdRender from '../components/ads/AdRender';
import {
  getLocalizedCategoryDescription,
  getLocalizedCategoryName,
  isAmharicLanguage,
} from '../utils/categoryI18n';

const CategoryPage = () => {
  const { slug } = useParams();
  const [news, setNews] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const { t, i18n } = useTranslation();
  const isAmharic = isAmharicLanguage(i18n.language);

  const getCategoryName = () => getLocalizedCategoryName(category, slug, t, i18n.language);
  const getCategoryDescription = () => getLocalizedCategoryDescription(category, slug, t, i18n.language);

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
      const data = await categoryApi.getCategoryBySlug(slug);
      setCategory(data);
    } catch (err) {
      console.error('Failed to load category info:', err);
    }
  };

  const fetchCategoryNews = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await newsApi.getNewsByCategory(slug, { page, size: 12 });
      setNews(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError(t('categoryPage.loadError'));
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.max(0, Math.floor((now - date) / (1000 * 60 * 60)));
    if (diffHours < 24) return t('categoryPage.hoursAgo', { count: diffHours });
    const diffDays = Math.floor(diffHours / 24);
    return t('categoryPage.daysAgo', { count: diffDays });
  };

  // Category color mapping
  const getCategoryColor = (categorySlug) => {
    const colors = {
      'breaking-news': 'bg-red-700',
      politics: 'bg-blue-900',
      economy: 'bg-green-700',
      'social-affairs': 'bg-purple-800',
      sports: 'bg-orange-600',
      sport: 'bg-orange-600',
      education: 'bg-purple-700',
      international: 'bg-red-700',
      health: 'bg-teal-600',
      'health-and-public-welfare': 'bg-teal-700',
      technology: 'bg-indigo-600',
      entertainment: 'bg-pink-600',
    };
    return colors[categorySlug] || 'bg-blue-900';
  };

  if (loading && page === 0) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="bg-blue-900 py-8 sm:py-10">
          <div className="max-w-7xl mx-auto px-4 space-y-3">
            <div className="h-4 w-36 bg-white/20 rounded animate-pulse" />
            <div className="h-9 sm:h-11 w-64 max-w-full bg-white/25 rounded animate-pulse" />
            <div className="h-4 w-96 max-w-full bg-white/15 rounded animate-pulse" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-12 gap-6 lg:gap-8">
          <div className="col-span-12 lg:col-span-8 space-y-6">
            <div className="bg-white rounded-xl overflow-hidden shadow-sm">
              <div className="skeleton aspect-[16/9] w-full rounded-none" />
              <div className="p-5 space-y-3">
                <div className="skeleton h-4 w-24" />
                <div className="skeleton h-7 w-full" />
                <div className="skeleton h-4 w-4/5" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden shadow-sm">
                  <div className="skeleton aspect-[16/10] w-full rounded-none" />
                  <div className="p-4 space-y-2.5">
                    <div className="skeleton h-5 w-full" />
                    <div className="skeleton h-4 w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="col-span-12 lg:col-span-4 space-y-4">
            <div className="bg-white rounded-xl p-6 shadow-sm space-y-3">
              <div className="skeleton h-6 w-32" />
              <div className="skeleton h-32 w-full" />
            </div>
          </div>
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
        <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8 lg:py-10">
          {/* Breadcrumb */}
          <div className="flex flex-wrap items-center gap-y-1 text-xs sm:text-sm text-white/80 mb-3 sm:mb-4">
            <Link to="/" className="hover:text-white py-1">{t('nav.home')}</Link>
            <ChevronRight className="w-4 h-4 mx-1.5 sm:mx-2 flex-shrink-0" />
            <span className="text-white font-medium capitalize break-words">{getCategoryName()}</span>
          </div>
          
          <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold capitalize leading-tight break-words">
            {getCategoryName()}
          </h1>
          {(category?.description || isAmharic) && getCategoryDescription() && (
            <p className="mt-2 sm:mt-3 text-white/85 text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed">
              {getCategoryDescription()}
            </p>
          )}
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        {error ? (
          <div className="text-center py-12 bg-white rounded-xl shadow-sm px-4">
            <p className="text-red-600 mb-4">{error}</p>
            <button 
              type="button"
              onClick={fetchCategoryNews} 
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors"
            >
              {t('categoryPage.tryAgain')}
            </button>
          </div>
        ) : news.length === 0 ? (
          <div className="text-center py-12 sm:py-16 bg-white rounded-xl shadow-sm px-4">
            <Newspaper className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900 mb-2">
              {t('categoryPage.noArticlesTitle')}
            </h2>
            <p className="text-neutral-500 mb-6 max-w-md mx-auto text-sm sm:text-base">
              {t('categoryPage.noArticlesSubtitle')}
            </p>
            <Link 
              to="/" 
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors"
            >
              {t('categoryPage.returnHome')}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-12 gap-6 lg:gap-8">
            {/* Main Content */}
            <div className="col-span-12 lg:col-span-8 min-w-0">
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
                          {t('categoryPage.breaking')}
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
                            {t('categoryPage.breaking')}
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
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 mt-8 sm:mt-10">
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.max(0, p - 1))}
                    disabled={page === 0}
                    className="inline-flex items-center min-h-[44px] px-4 sm:px-5 py-2.5 border border-neutral-300 rounded-lg text-neutral-700 hover:bg-neutral-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    {t('categoryPage.previous')}
                  </button>
                  <span className="text-sm sm:text-base text-neutral-600 font-medium px-2">
                    {t('categoryPage.pageOf', { page: page + 1, total: totalPages })}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                    className="inline-flex items-center min-h-[44px] px-4 sm:px-5 py-2.5 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {t('categoryPage.next')}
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
