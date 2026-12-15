import { useQuery } from 'react-query';
import { Link } from 'react-router-dom';
import { Zap, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { newsApi } from '../../api/newsApi';

const NewsTicker = () => {
  const { t } = useTranslation();
  // Fetch breaking news
  const { data: breakingNews = [] } = useQuery(
    'breaking-news-ticker',
    async () => {
      const response = await newsApi.getNews({ isBreaking: true, size: 5 });
      return response.content || [];
    },
    { staleTime: 60 * 1000 } // Cache for 1 minute
  );

  if (breakingNews.length === 0) return null;

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-red-700 via-red-600 to-red-700">
      {/* Animated background pulse */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer"></div>
      
      <div className="container-fluid relative">
        <div className="flex items-center py-2 sm:py-2.5">
          {/* Breaking Badge - Premium Design */}
          <div className="flex-shrink-0 flex items-center mr-2 sm:mr-4">
            {/* Pulsing dot */}
            <div className="relative mr-1.5 sm:mr-2 hidden sm:block">
              <span className="absolute inline-flex h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full bg-white opacity-75 animate-ping"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-white"></span>
            </div>
            
            {/* Breaking label with gradient background */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-white text-red-600 px-2 sm:px-3 py-1 sm:py-1.5 rounded-md font-bold text-[11px] sm:text-xs uppercase tracking-wider shadow-sm">
              <Zap className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
              <span>{t('categoryPage.breaking', 'Breaking')}</span>
            </div>
          </div>

          {/* Scrolling News Container */}
          <div className="flex-1 min-w-0 overflow-hidden relative">
            {/* Fade edges */}
            <div className="absolute left-0 top-0 bottom-0 w-6 sm:w-12 bg-gradient-to-r from-red-600 to-transparent z-10 pointer-events-none"></div>
            <div className="absolute right-0 top-0 bottom-0 w-6 sm:w-12 bg-gradient-to-l from-red-600 to-transparent z-10 pointer-events-none"></div>
            
            {/* Ticker Content */}
            <div className="news-ticker-content">
              {breakingNews.map((news, index) => (
                <Link 
                  key={news.id} 
                  to={`/news/${news.slug || news.id}`}
                  className="group inline-flex items-center mx-6 text-white/90 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4 mr-1 text-yellow-300 opacity-80" />
                  <span className="font-medium text-sm group-hover:underline decoration-yellow-300 underline-offset-2">
                    {news.title}
                  </span>
                  {index < breakingNews.length - 1 && (
                    <span className="ml-6 text-yellow-300/60">•</span>
                  )}
                </Link>
              ))}
              {/* Duplicate for seamless loop */}
              {breakingNews.map((news, index) => (
                <Link 
                  key={`dup-${news.id}`} 
                  to={`/news/${news.slug || news.id}`}
                  className="group inline-flex items-center mx-6 text-white/90 hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4 mr-1 text-yellow-300 opacity-80" />
                  <span className="font-medium text-sm group-hover:underline decoration-yellow-300 underline-offset-2">
                    {news.title}
                  </span>
                  {index < breakingNews.length - 1 && (
                    <span className="ml-6 text-yellow-300/60">•</span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      {/* Bottom accent line */}
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-400"></div>
    </div>
  );
};

export default NewsTicker;
