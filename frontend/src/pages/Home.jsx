import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { ArrowRight, TrendingUp, Clock, Loader2, Eye, ChevronRight } from 'lucide-react';
import { newsApi } from '../api/newsApi';
import categoryApi from '../api/categoryApi';
import AdRender from '../components/ads/AdRender';

import { useTranslation } from 'react-i18next';
import { getLocalizedCategoryName } from '../utils/categoryI18n';

const Home = () => {
  const { t, i18n } = useTranslation();

  const getNewsCategoryLabel = (newsItem) => {
    if (!newsItem?.categoryName) return t('home.hero.latest');
    const matched = allCategories.find(
      (c) => c.slug === newsItem.categorySlug || c.name?.toLowerCase() === newsItem.categoryName.toLowerCase()
    );
    return getLocalizedCategoryName(
      matched || { name: newsItem.categoryName, slug: newsItem.categorySlug },
      newsItem.categorySlug || newsItem.categoryName?.toLowerCase().replace(/\s+/g, '-'),
      t,
      i18n.language
    );
  };
  // Fetch categories
  const { data: allCategories = [] } = useQuery(
    'home-categories',
    categoryApi.getAllCategories,
    { staleTime: 5 * 60 * 1000 }
  );

  // Sort categories by display order
  const sortedCategories = [...allCategories].sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  // Find specific categories
  const politicsCategory = allCategories.find(c => c.slug === 'politics' || c.name.toLowerCase() === 'politics');
  const economyCategory = allCategories.find(c => c.slug === 'economy' || c.name.toLowerCase() === 'economy');
  const sportsCategory = allCategories.find(
    c => c.slug === 'sports' || c.slug === 'sport' || c.name.toLowerCase() === 'sports' || c.name.toLowerCase() === 'sport'
  );

  // Fetch featured news (most recent)
  const { data: featuredData, isLoading: loadingFeatured } = useQuery(
    'featured-news-home',
    () => newsApi.getNews({ page: 0, size: 6, sortBy: 'publishedAt' }),
    { staleTime: 2 * 60 * 1000 }
  );
  const featuredNews = featuredData?.content || [];
  const heroNews = featuredNews[0];
  const secondaryNews = featuredNews.slice(1, 5);

  // Fetch Politics News
  const { data: politicsNewsData } = useQuery(
    ['politics-news', politicsCategory?.slug],
    () => politicsCategory ? newsApi.getNewsByCategory(politicsCategory.slug, { page: 0, size: 4 }) : Promise.resolve({ content: [] }),
    { enabled: !!politicsCategory, staleTime: 2 * 60 * 1000 }
  );
  const politicsNews = politicsNewsData?.content || [];

  // Fetch Economy News
  const { data: economyNewsData } = useQuery(
    ['economy-news', economyCategory?.slug],
    () => economyCategory ? newsApi.getNewsByCategory(economyCategory.slug, { page: 0, size: 4 }) : Promise.resolve({ content: [] }),
    { enabled: !!economyCategory, staleTime: 2 * 60 * 1000 }
  );
  const economyNews = economyNewsData?.content || [];

  // Fetch Sports News
  const { data: sportsNewsData } = useQuery(
    ['sports-news', sportsCategory?.slug],
    () => sportsCategory ? newsApi.getNewsByCategory(sportsCategory.slug, { page: 0, size: 3 }) : Promise.resolve({ content: [] }),
    { enabled: !!sportsCategory, staleTime: 2 * 60 * 1000 }
  );
  const sportsNews = sportsNewsData?.content || [];

  // Fetch trending news
  const { data: trendingNews = [] } = useQuery(
    'trending-news-home',
    () => newsApi.getTrendingNews(6),
    { staleTime: 2 * 60 * 1000 }
  );

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return `${diffDays}d ago`;
  };

  if (loadingFeatured) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-7">
                <div className="skeleton aspect-[16/10] w-full rounded-lg" />
              </div>
              <div className="col-span-12 lg:col-span-5 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-4 pb-4 border-b border-neutral-100 last:border-0">
                    <div className="skeleton w-24 sm:w-28 h-20 rounded flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-3 w-16" />
                      <div className="skeleton h-5 w-full" />
                      <div className="skeleton h-3 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Banner Ad — Major Campaigns */}
      <div className="max-w-7xl mx-auto px-4 pt-4 sm:pt-6">
        <AdRender zone="HERO_BANNER" />
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          HERO SECTION - Guardian/BBC Style Grid Layout
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-5 sm:py-8">
          <div className="grid grid-cols-12 gap-5 sm:gap-6">
            
            {/* Main Featured Story - Large Left */}
            <div className="col-span-12 lg:col-span-7 min-w-0">
              {heroNews && (
                <article className="group relative">
                  <Link to={`/news/${heroNews.slug || heroNews.id}`}>
                    <div className="relative aspect-[16/10] overflow-hidden rounded-lg">
                      <img
                        src={heroNews.coverImage || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800'}
                        alt={heroNews.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                      
                      {/* Content Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 lg:p-8">
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                          <span className="px-2 py-1 bg-red-600 text-white text-[11px] sm:text-xs font-bold uppercase tracking-wider rounded-sm">
                            {getNewsCategoryLabel(heroNews)}
                          </span>
                          <span className="text-white/85 text-xs sm:text-sm flex items-center">
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            {formatTimeAgo(heroNews.publishedAt)}
                          </span>
                        </div>
                        <h1 className="text-xl sm:text-2xl lg:text-4xl font-serif font-bold text-white leading-tight mb-1.5 sm:mb-3 group-hover:underline decoration-2 underline-offset-4 line-clamp-3">
                          {heroNews.title}
                        </h1>
                        <p className="hidden sm:line-clamp-2 text-white/90 text-sm sm:text-base lg:text-lg max-w-2xl">
                          {heroNews.excerpt}
                        </p>
                      </div>
                    </div>
                  </Link>
                </article>
              )}
            </div>

            {/* Secondary Stories - Right Column Grid */}
            <div className="col-span-12 lg:col-span-5 min-w-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                {secondaryNews.map((news, index) => (
                  <article 
                    key={news.id} 
                    className={`group ${index < 2 ? 'border-b border-neutral-200 pb-4' : ''}`}
                  >
                    <Link to={`/news/${news.slug || news.id}`} className="flex gap-3 sm:gap-4 min-h-[44px]">
                      <div className="flex-shrink-0 w-24 h-20 sm:w-28 sm:h-20 lg:w-32 lg:h-24 overflow-hidden rounded">
                        <img
                          src={news.coverImage || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=300'}
                          alt={news.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-blue-800 uppercase tracking-wide">
                          {news.categoryName ? getNewsCategoryLabel(news) : ''}
                        </span>
                        <h3 className="font-serif font-semibold text-neutral-900 leading-snug mt-1 line-clamp-2 group-hover:text-blue-800 transition-colors">
                          {news.title}
                        </h3>
                        <span className="text-xs text-neutral-500 mt-2 block">
                          {formatTimeAgo(news.publishedAt)}
                        </span>
                      </div>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ad Banner */}
      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-6">
        <AdRender zone="LEADERBOARD" />
        <AdRender zone="HOME_BANNER" />
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════
          MAIN CONTENT GRID - Three Column Layout
      ═══════════════════════════════════════════════════════════════════════ */}
      <section className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          
          {/* LEFT COLUMN - Major Category (Politics) */}
          <div className="col-span-12 lg:col-span-8 min-w-0">
            
            {/* Politics Section */}
            <div className="mb-10 sm:mb-12">
              <div className="flex items-center justify-between border-b-2 border-blue-900 pb-2 mb-5 sm:mb-6">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-blue-900 flex items-center">
                  <span className="w-1.5 h-7 sm:h-8 bg-red-600 mr-2.5 sm:mr-3 rounded-full"></span>
                  {t('home.sections.politics')}
                </h2>
                <Link 
                  to={`/category/${politicsCategory?.slug || 'politics'}`}
                  className="text-blue-800 hover:text-blue-600 font-medium text-sm inline-flex items-center min-h-[44px] group whitespace-nowrap"
                >
                  {t('home.seeAll', 'See all')}
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {politicsNews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Featured Politics Article */}
                  <article className="md:col-span-2 group">
                    <Link to={`/news/${politicsNews[0]?.slug || politicsNews[0]?.id}`} className="block">
                      <div className="aspect-[16/9] sm:aspect-[21/9] overflow-hidden rounded-lg mb-4">
                        <img
                          src={politicsNews[0]?.coverImage || 'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=800'}
                          alt={politicsNews[0]?.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900 group-hover:text-blue-800 transition-colors leading-tight">
                        {politicsNews[0]?.title}
                      </h3>
                      <p className="text-neutral-600 mt-2 line-clamp-2 text-base sm:text-lg">
                        {politicsNews[0]?.excerpt}
                      </p>
                      <div className="flex items-center gap-4 mt-3 text-xs sm:text-sm text-neutral-500">
                        <span className="flex items-center"><Clock className="w-4 h-4 mr-1" /> {formatTimeAgo(politicsNews[0]?.publishedAt)}</span>
                        <span className="flex items-center"><Eye className="w-4 h-4 mr-1" /> {politicsNews[0]?.viewCount || 0} {t('home.views', 'views')}</span>
                      </div>
                    </Link>
                  </article>
                  
                  {/* Secondary Politics Articles */}
                  {politicsNews.slice(1, 4).map((news) => (
                    <article key={news.id} className="group border-t border-neutral-200 pt-4">
                      <Link to={`/news/${news.slug || news.id}`}>
                        <h4 className="font-serif font-semibold text-neutral-900 group-hover:text-blue-800 transition-colors line-clamp-2 text-base sm:text-lg">
                          {news.title}
                        </h4>
                        <p className="text-neutral-500 text-sm mt-1 line-clamp-2">{news.excerpt}</p>
                        <span className="text-xs text-neutral-400 mt-2 block">{formatTimeAgo(news.publishedAt)}</span>
                      </Link>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-500 text-center py-8 bg-white rounded-xl border border-neutral-100">{t('home.noPoliticsNews', 'No politics news available')}</p>
              )}
            </div>

            {/* In-Feed Ad */}
            <div className="my-8">
              <AdRender zone="IN_FEED" />
            </div>

            {/* Economy Section */}
            <div className="mb-10 sm:mb-12">
              <div className="flex items-center justify-between border-b-2 border-green-700 pb-2 mb-5 sm:mb-6">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-green-800 flex items-center">
                  <span className="w-1.5 h-7 sm:h-8 bg-yellow-500 mr-2.5 sm:mr-3 rounded-full"></span>
                  {t('home.sections.economy')}
                </h2>
                <Link 
                  to={`/category/${economyCategory?.slug || 'economy'}`}
                  className="text-green-700 hover:text-green-600 font-medium text-sm inline-flex items-center min-h-[44px] group whitespace-nowrap"
                >
                  {t('home.seeAll', 'See all')}
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
              
              {economyNews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {economyNews.slice(0, 4).map((news) => (
                    <article key={news.id} className="group flex gap-3 sm:gap-4">
                      <div className="flex-shrink-0 w-24 h-24 overflow-hidden rounded-lg">
                        <img
                          src={news.coverImage || 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=200'}
                          alt={news.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <Link to={`/news/${news.slug || news.id}`}>
                          <h4 className="font-serif font-semibold text-neutral-900 group-hover:text-green-700 transition-colors line-clamp-2">
                            {news.title}
                          </h4>
                          <span className="text-xs text-neutral-400 mt-1 block">{formatTimeAgo(news.publishedAt)}</span>
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="text-neutral-500 text-center py-8 bg-white rounded-xl border border-neutral-100">{t('home.noEconomyNews', 'No economy news available')}</p>
              )}
            </div>

            {/* Sports Section - If Available */}
            {sportsNews.length > 0 && (
              <div className="mb-12">
                <div className="flex items-center justify-between border-b-2 border-orange-600 pb-2 mb-6">
                  <h2 className="font-serif text-2xl font-bold text-orange-700 flex items-center">
                    <span className="w-1.5 h-8 bg-orange-500 mr-3 rounded-full"></span>
                    {sportsCategory ? getLocalizedCategoryName(sportsCategory, sportsCategory.slug, t, i18n.language) : t('home.sections.sports')}
                  </h2>
                  <Link 
                    to={`/category/${sportsCategory?.slug || 'sports'}`}
                    className="text-orange-600 hover:text-orange-500 font-medium text-sm inline-flex items-center min-h-[44px] group whitespace-nowrap"
                  >
                    {t('home.seeAll', 'See all')}
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {sportsNews.map((news) => (
                    <article key={news.id} className="group">
                      <Link to={`/news/${news.slug || news.id}`}>
                        <div className="aspect-[4/3] overflow-hidden rounded-lg mb-3">
                          <img
                            src={news.coverImage || 'https://images.unsplash.com/photo-1461896836934- voices-640280?w=400'}
                            alt={news.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <h4 className="font-serif font-semibold text-neutral-900 group-hover:text-orange-600 transition-colors line-clamp-2">
                          {news.title}
                        </h4>
                        <span className="text-xs text-neutral-400 mt-1 block">{formatTimeAgo(news.publishedAt)}</span>
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="col-span-12 lg:col-span-4">
            {/* Trending Section */}
            <div className="bg-neutral-900 text-white rounded-xl p-6 mb-6">
              <h3 className="font-serif text-xl font-bold flex items-center mb-6">
                <TrendingUp className="w-5 h-5 text-red-500 mr-2" />
                {t('home.hero.trending')}
              </h3>
              <div className="space-y-4">
                {trendingNews.map((news, index) => (
                  <Link 
                    key={news.id}
                    to={`/news/${news.slug || news.id}`}
                    className="flex items-start gap-3 group py-3 border-b border-neutral-700 last:border-0"
                  >
                    <span className="text-3xl font-serif font-bold text-neutral-600 group-hover:text-red-500 transition-colors">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <h4 className="font-medium text-white/90 group-hover:text-white line-clamp-2 leading-snug">
                        {news.title}
                      </h4>
                      <span className="text-xs text-neutral-400 flex items-center mt-1">
                        <Eye className="w-3 h-3 mr-1" /> {news.viewCount?.toLocaleString() || 0} views
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Sidebar Ads */}
            <AdRender zone="SIDEBAR_SKYSCRAPER" />
            <AdRender zone="SIDEBAR" />

            {/* Quick Links / Categories */}
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mt-6">
              <h3 className="font-serif text-lg font-bold text-neutral-900 mb-4">{t('home.sidebar.browse')}</h3>
              <div className="flex flex-wrap gap-2">
                {sortedCategories.slice(0, 8).map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    className="inline-flex items-center min-h-[40px] px-3.5 py-1.5 bg-neutral-100 hover:bg-blue-900 hover:text-white text-neutral-700 text-sm font-medium rounded-full transition-colors"
                  >
                    {getLocalizedCategoryName(cat, cat.slug, t, i18n.language)}
                  </Link>
                ))}
              </div>
            </div>

            {/* Newsletter Signup */}
            <div className="bg-gradient-to-br from-blue-900 to-blue-800 text-white rounded-xl p-6 mt-6">
              <h3 className="font-serif text-lg font-bold mb-2">{t('home.sidebar.stayInformed')}</h3>
              <p className="text-blue-100 text-sm mb-4">{t('home.sidebar.newsletterDesc')}</p>
              <form className="space-y-3">
                <input
                  type="email"
                  placeholder={t('footer.newsletter.placeholder')}
                  className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/50"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-white text-blue-900 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
                >
                  {t('footer.newsletter.button')}
                </button>
              </form>
            </div>
          </aside>
        </div>
      </section>

      {/* Popup Ad */}
      <AdRender zone="POPUP" />
    </div>
  );
};

export default Home;
