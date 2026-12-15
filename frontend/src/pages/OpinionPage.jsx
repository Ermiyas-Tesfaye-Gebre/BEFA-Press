import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, BookOpen, PenLine, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import OpinionCard from '../components/opinions/OpinionCard';
import { opinionApi } from '../api/opinionApi';
import AdRender from '../components/ads/AdRender';

import { useTranslation } from 'react-i18next';

const OpinionPage = () => {
  const { t } = useTranslation();
  const [opinions, setOpinions] = useState([]);
  const [featuredOpinions, setFeaturedOpinions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchOpinions();
    fetchFeaturedOpinions();
  }, [page]);

  const fetchOpinions = async () => {
    try {
      setLoading(true);
      const response = await opinionApi.getOpinions({ page, size: 9 });
      setOpinions(response.content || []);
      setTotalPages(response.totalPages || 0);
    } catch (err) {
      setError('Failed to load opinions');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedOpinions = async () => {
    try {
      const response = await opinionApi.getFeaturedOpinions();
      setFeaturedOpinions(Array.isArray(response) ? response.slice(0, 3) : []);
    } catch (err) {
      console.error('Failed to load featured opinions:', err);
    }
  };

  if (loading && page === 0) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-900 mx-auto mb-4" />
          <p className="text-neutral-500">Loading opinions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
          <p className="text-red-600 mb-4">{t('opinions.loadError', error)}</p>
          <button 
            type="button"
            onClick={fetchOpinions}
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors"
          >
            {t('categoryPage.tryAgain', 'Try Again')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Hero Header */}
      <section className="bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-8 sm:py-12 lg:py-16">
          <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 bg-yellow-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <PenLine className="w-5 h-5 sm:w-6 sm:h-6 text-neutral-900" />
            </div>
            <div className="min-w-0">
              <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold leading-tight">{t('opinions.pageTitle')}</h1>
              <p className="text-neutral-400 mt-1 text-sm sm:text-base">{t('opinions.pageSubtitle')}</p>
            </div>
          </div>
          <p className="text-neutral-300 text-sm sm:text-base lg:text-lg max-w-2xl mt-3 sm:mt-4 leading-relaxed">
            {t('opinions.pageDescription')}
          </p>
        </div>
      </section>

      {/* Featured Opinions */}
      {featuredOpinions.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-serif text-2xl font-bold text-neutral-900 flex items-center">
              <Quote className="w-6 h-6 text-yellow-500 mr-2" />
              {t('opinions.editorsPicks')}
            </h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Featured */}
            {featuredOpinions[0] && (
              <div className="lg:col-span-2">
                <Link 
                  to={`/opinions/${featuredOpinions[0].slug}`}
                  className="group block bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow h-full"
                >
                  <div className="grid md:grid-cols-2 h-full">
                    <div className="aspect-[4/3] md:aspect-auto overflow-hidden">
                      <img
                        src={featuredOpinions[0].coverImage || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600'}
                        alt={featuredOpinions[0].title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 sm:p-6 flex flex-col justify-center">
                      <span className="text-xs font-bold text-yellow-600 uppercase tracking-wider mb-2">Featured Opinion</span>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900 group-hover:text-blue-800 transition-colors mb-3 leading-snug">
                        {featuredOpinions[0].title}
                      </h3>
                      <p className="text-neutral-600 line-clamp-3 mb-4">{featuredOpinions[0].excerpt}</p>
                      <div className="flex items-center mt-auto">
                        <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center text-white font-medium">
                          {featuredOpinions[0].author?.fullName?.charAt(0) || 'A'}
                        </div>
                        <div className="ml-3">
                          <p className="font-medium text-neutral-900 text-sm">{featuredOpinions[0].author?.fullName}</p>
                          <p className="text-xs text-neutral-500">{featuredOpinions[0].author?.department || 'Contributor'}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            )}
            
            {/* Secondary Featured */}
            <div className="space-y-4">
              {featuredOpinions.slice(1, 3).map((opinion) => (
                <Link
                  key={opinion.id}
                  to={`/opinions/${opinion.slug}`}
                  className="group block bg-white rounded-xl p-5 shadow-sm hover:shadow-lg transition-shadow"
                >
                  <span className="text-xs font-bold text-yellow-600 uppercase tracking-wider">Opinion</span>
                  <h4 className="font-serif font-bold text-lg text-neutral-900 group-hover:text-blue-800 transition-colors mt-2 line-clamp-2">
                    {opinion.title}
                  </h4>
                  <p className="text-neutral-500 text-sm mt-2 line-clamp-2">{opinion.excerpt}</p>
                  <div className="flex items-center mt-4">
                    <div className="w-8 h-8 bg-neutral-200 rounded-full flex items-center justify-center text-neutral-600 font-medium text-sm">
                      {opinion.author?.fullName?.charAt(0) || 'A'}
                    </div>
                    <span className="ml-2 text-sm text-neutral-600">{opinion.author?.fullName}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-12 gap-8">
          {/* Opinions Grid */}
          <div className="col-span-12 lg:col-span-8">
            <div className="flex items-center justify-between border-b-2 border-neutral-900 pb-2 mb-6">
              <h2 className="font-serif text-2xl font-bold text-neutral-900">{t('opinions.allOpinions')}</h2>
            </div>
            
            {opinions.length === 0 ? (
              <div className="text-center py-12 sm:py-16 bg-white rounded-xl px-4">
                <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
                <h3 className="font-serif text-xl font-bold text-neutral-900 mb-2">{t('opinions.noOpinionsTitle', 'No Opinions Yet')}</h3>
                <p className="text-neutral-500 text-sm sm:text-base">{t('opinions.noOpinionsSubtitle', 'Check back later for expert analysis and commentary.')}</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {opinions.map((opinion) => (
                    <OpinionCard key={opinion.id} opinion={opinion} />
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
                      {t('categoryPage.previous', 'Previous')}
                    </button>
                    <span className="text-sm sm:text-base text-neutral-600 font-medium px-2">
                      {t('categoryPage.pageOf', { page: page + 1, total: totalPages, defaultValue: `Page ${page + 1} of ${totalPages}` })}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                      disabled={page >= totalPages - 1}
                      className="inline-flex items-center min-h-[44px] px-4 sm:px-5 py-2.5 bg-blue-900 text-white rounded-lg hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {t('categoryPage.next', 'Next')}
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-4 space-y-6">
            {/* About Opinions */}
            <div className="bg-neutral-900 text-white rounded-xl p-6">
              <h3 className="font-serif text-lg font-bold mb-3">{t('opinions.aboutTitle')}</h3>
              <p className="text-neutral-300 text-sm leading-relaxed">
                {t('opinions.aboutDescription')}
              </p>
              <div className="mt-4 pt-4 border-t border-neutral-700">
                <p className="text-xs text-neutral-400">{t('opinions.contribute')}</p>
                <Link 
                  to="/register" 
                  className="text-yellow-400 font-medium text-sm hover:text-yellow-300"
                >
                  {t('opinions.apply')}
                </Link>
              </div>
            </div>

            <AdRender zone="SIDEBAR_SKYSCRAPER" />
            <AdRender zone="SIDEBAR" />
          </aside>
        </div>
      </section>
    </div>
  );
};

export default OpinionPage;
