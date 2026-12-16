import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Loader2, Clock, User, Eye, Tag, Share2,
  Newspaper, ChevronRight, Bookmark, MessageSquare
} from 'lucide-react';
import { newsApi } from '../api/newsApi';
import { analyticsApi } from '../api/analyticsApi';
import ShareExportPanel from '../components/common/ShareExportPanel';
import CommentSection from '../components/comments/CommentSection';
import AdRender from '../components/ads/AdRender';
import { applyArticleSeoMeta, resetDefaultSeoMeta } from '../utils/seoMeta';

/**
 * Splits article HTML at approximately the midpoint paragraph
 * and injects an INLINE_ARTICLE_MID ad between the two halves.
 */
const ArticleContentWithMidAd = ({ content }) => {
  const { firstHalf, secondHalf } = useMemo(() => {
    if (!content) return { firstHalf: '', secondHalf: '' };

    // Split by closing paragraph/heading/div/list tags to find a midpoint
    const blockTagRegex = /<\/(p|h[1-6]|div|ul|ol|blockquote|figure|table)>/gi;
    const matches = [...content.matchAll(blockTagRegex)];

    if (matches.length < 4) {
      // Too short to split — just render everything as one block
      return { firstHalf: content, secondHalf: '' };
    }

    // Find the midpoint match index
    const midIndex = Math.floor(matches.length / 2);
    const splitPos = matches[midIndex].index + matches[midIndex][0].length;

    return {
      firstHalf: content.slice(0, splitPos),
      secondHalf: content.slice(splitPos)
    };
  }, [content]);

  const proseClasses = "prose prose-lg max-w-none prose-headings:font-serif prose-headings:text-neutral-900 prose-p:text-neutral-700 prose-p:leading-relaxed prose-a:text-blue-700 prose-a:no-underline hover:prose-a:underline prose-img:rounded-lg";

  if (!secondHalf) {
    return (
      <div
        className={proseClasses}
        dangerouslySetInnerHTML={{ __html: firstHalf }}
      />
    );
  }

  return (
    <>
      <div
        className={proseClasses}
        dangerouslySetInnerHTML={{ __html: firstHalf }}
      />
      {/* Mid-Article Ad */}
      <div className="my-8 not-prose">
        <AdRender zone="INLINE_ARTICLE_MID" />
      </div>
      <div
        className={proseClasses}
        dangerouslySetInnerHTML={{ __html: secondHalf }}
      />
    </>
  );
};

const NewsDetail = () => {
  const { slug } = useParams();
  const [news, setNews] = useState(null);
  const [relatedNews, setRelatedNews] = useState([]);
  const [shareLinks, setShareLinks] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (slug) {
      fetchNews();
      window.scrollTo(0, 0);
    }
    return () => {
      resetDefaultSeoMeta();
    };
  }, [slug]);

  useEffect(() => {
    if (!news) return;
    const articleSlug = news.slug || slug;
    const canonicalUrl = `${window.location.origin}/news/${articleSlug}`;
    applyArticleSeoMeta({
      title: news.title,
      description: news.excerpt,
      content: news.content,
      coverImage: news.coverImage,
      url: canonicalUrl,
    });
  }, [news, slug]);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const data = await newsApi.getNewsBySlug(slug);
      setNews(data);
      
      if (data?.id) {
        newsApi.incrementView(data.id).catch(console.error);
        trackView(data.id, data.title);
        
        // Fetch share links from backend
        newsApi.getShareLinks(data.id)
          .then(links => setShareLinks(links))
          .catch(err => {
            console.error('Failed to fetch share links:', err);
            setShareLinks({});
          });

        try {
          const related = await newsApi.getRelatedNews(data.id, 4);
          setRelatedNews(Array.isArray(related) ? related : []);
        } catch (e) {
          console.error('Failed to fetch related news:', e);
        }
      }
    } catch (err) {
      setError('Article not found');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getSessionId = () => {
    let sessionId = localStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  };

  const handleShare = async (platform) => {
    try {
      await analyticsApi.trackShare({
        entityType: 'NEWS',
        entityId: news.id,
        platform: platform
      });
    } catch (err) {
      console.error('Failed to track share:', err);
    }
  };

  const trackView = async (newsId, articleTitle = '') => {
    try {
      // Simple detection: check if title contains Ethiopic characters
      const isAmharic = /[\u1200-\u137F]/.test(articleTitle || '');
      
      await analyticsApi.trackPageHit({
        entityType: 'NEWS',
        entityId: newsId,
        sessionId: getSessionId(),
        referrer: document.referrer,
        language: isAmharic ? 'am' : 'en'
      });
    } catch (err) {
      console.error('Failed to track page view:', err);
    }
  };

  const handleExportPdf = async () => {
    try {
      const blob = await newsApi.exportToPdf(news.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${news.slug}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('PDF export failed:', err);
    }
  };

  const handleExportWord = async () => {
    try {
      const blob = await newsApi.exportToWord(news.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${news.slug}.docx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Word export failed:', err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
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

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="bg-white border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="skeleton h-4 w-48" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
          <div className="grid grid-cols-12 gap-6 lg:gap-8">
            <div className="col-span-12 lg:col-span-8 bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="skeleton aspect-[16/9] sm:aspect-[21/9] w-full rounded-none" />
              <div className="p-4 sm:p-6 lg:p-10 space-y-4">
                <div className="skeleton h-6 w-28" />
                <div className="skeleton h-9 w-full" />
                <div className="skeleton h-9 w-3/4" />
                <div className="skeleton h-5 w-full mt-4" />
                <div className="skeleton h-5 w-5/6" />
              </div>
            </div>
            <div className="col-span-12 lg:col-span-4 space-y-4">
              <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
                <div className="skeleton h-6 w-36" />
                <div className="skeleton h-20 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <Newspaper className="w-16 h-16 sm:w-20 sm:h-20 text-neutral-300 mx-auto mb-4" />
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-neutral-900 mb-2">
            Article Not Found
          </h2>
          <p className="text-neutral-600 mb-6 text-sm sm:text-base">{error}</p>
          <Link 
            to="/" 
            className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 bg-blue-900 text-white font-medium rounded-lg hover:bg-blue-800 transition-colors"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center gap-y-1 text-xs sm:text-sm text-neutral-500">
            <Link to="/" className="hover:text-blue-900 py-1">Home</Link>
            <ChevronRight className="w-4 h-4 mx-1.5 sm:mx-2 flex-shrink-0" />
            {news.category && (
              <>
                <Link 
                  to={`/category/${news.category.slug}`} 
                  className="hover:text-blue-900 font-medium text-blue-800 py-1"
                >
                  {news.category.name}
                </Link>
                <ChevronRight className="w-4 h-4 mx-1.5 sm:mx-2 flex-shrink-0" />
              </>
            )}
            <span className="text-neutral-400 truncate max-w-[180px] sm:max-w-xs">{news.title}</span>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <article className="max-w-7xl mx-auto px-4 py-6 sm:py-8">
        <div className="grid grid-cols-12 gap-6 lg:gap-8">
          
          {/* Main Content */}
          <div className="col-span-12 lg:col-span-8 min-w-0">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              
              {/* Hero Image */}
              {news.coverImage && (
                <div className="relative aspect-[16/9] sm:aspect-[21/9]">
                  <img 
                    src={news.coverImage} 
                    alt={news.title}
                    className="w-full h-full object-cover"
                  />
                  {news.isBreaking && (
                    <span className="absolute top-3 left-3 sm:top-4 sm:left-4 px-3 py-1.5 bg-red-600 text-white text-xs font-bold uppercase tracking-wider rounded shadow">
                      Breaking News
                    </span>
                  )}
                </div>
              )}
              
              <div className="p-4 sm:p-6 lg:p-10">
                {/* Category Badge */}
                {news.category && (
                  <Link 
                    to={`/category/${news.category.slug}`}
                    className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider rounded mb-3 sm:mb-4 hover:bg-blue-200 transition-colors"
                  >
                    {news.category.name}
                  </Link>
                )}

                {/* Title */}
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-neutral-900 leading-tight mb-4 break-words">
                  {news.title}
                </h1>

                {/* Excerpt */}
                {news.excerpt && (
                  <p className="text-base sm:text-lg lg:text-xl text-neutral-600 leading-relaxed mb-6 border-l-4 border-blue-900 pl-3.5 sm:pl-4">
                    {news.excerpt}
                  </p>
                )}

                {/* Meta Info */}
                <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4 text-xs sm:text-sm text-neutral-500 mb-6 sm:mb-8 pb-5 sm:pb-6 border-b border-neutral-200">
                  {news.author && (
                    <div className="flex items-center min-w-0">
                      <div className="w-10 h-10 rounded-full bg-blue-900 flex items-center justify-center mr-3 flex-shrink-0 overflow-hidden">
                        {news.author.profilePic ? (
                          <img 
                            src={news.author.profilePic} 
                            alt={news.author.fullName}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white font-medium">{news.author.fullName?.charAt(0)}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <span className="font-medium text-neutral-900 block truncate">{news.author.fullName}</span>
                        {news.author.role && (
                          <span className="text-xs text-neutral-400">{news.author.role.replace('ROLE_', '')}</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1 flex-shrink-0" />
                      {formatDate(news.publishedAt)}
                    </span>
                    {news.viewCount > 0 && (
                      <span className="flex items-center">
                        <Eye className="w-4 h-4 mr-1 flex-shrink-0" />
                        {news.viewCount.toLocaleString()} views
                      </span>
                    )}
                  </div>
                </div>

                {/* Share Bar */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-6 sm:mb-8 py-3 sm:py-4 border-b border-neutral-200">
                  <span className="text-sm font-medium text-neutral-500 flex items-center">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </span>
                  <ShareExportPanel 
                    shareLinks={shareLinks}
                    onShare={handleShare}
                    title={news.title}
                    excerpt={news.excerpt}
                    url={`${window.location.origin}/news/${news.slug || slug}`}
                    entityType="news"
                    entityId={news.id}
                    slug={news.slug || slug}
                    compact
                  />
                </div>

                {/* Inline Article Top Ad */}
                <div className="my-6">
                  <AdRender zone="INLINE_ARTICLE_TOP" />
                </div>

                {/* Article Content — split at midpoint for mid-article ad */}
                <ArticleContentWithMidAd content={news.content} />

                {/* Inline Article Bottom Ad */}
                <div className="my-8">
                  <AdRender zone="INLINE_ARTICLE_BOTTOM" />
                  <AdRender zone="IN_ARTICLE" />
                </div>

                {/* Tags */}
                {news.tags && (
                  <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-neutral-200">
                    <Tag className="w-4 h-4 text-neutral-400" />
                    {news.tags.split(',').map((tag, index) => (
                      <Link 
                        key={index}
                        to={`/search?q=${tag.trim()}`}
                        className="px-3 py-1 bg-neutral-100 text-neutral-600 rounded-full text-sm hover:bg-blue-100 hover:text-blue-800 transition-colors"
                      >
                        {tag.trim()}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Author Bio Box */}
                {news.author && (
                  <div className="mt-8 p-6 bg-neutral-100 rounded-xl">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-full bg-blue-900 flex items-center justify-center flex-shrink-0">
                        {news.author.profilePic ? (
                          <img 
                            src={news.author.profilePic} 
                            alt={news.author.fullName}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-2xl font-medium">{news.author.fullName?.charAt(0)}</span>
                        )}
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-lg text-neutral-900">{news.author.fullName}</h4>
                        {news.author.bio && (
                          <p className="text-neutral-600 text-sm mt-1">{news.author.bio}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <div className="mt-8">
              <CommentSection articleId={news.id} type="news" />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="col-span-12 lg:col-span-4 space-y-6">
            {/* Share & Export Panel */}
            <ShareExportPanel 
              shareLinks={shareLinks}
              onExportPdf={handleExportPdf}
              onExportWord={handleExportWord}
              onShare={handleShare}
              title={news.title}
              excerpt={news.excerpt}
              url={`${window.location.origin}/news/${news.slug || slug}`}
              entityType="news"
              entityId={news.id}
              slug={news.slug || slug}
            />

            {/* Related News */}
            {relatedNews.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="font-serif font-bold text-lg mb-4 flex items-center">
                  <span className="w-1 h-5 bg-blue-900 rounded mr-2"></span>
                  Related Stories
                </h3>
                <div className="space-y-4">
                  {relatedNews.map((item) => (
                    <Link 
                      key={item.id}
                      to={`/news/${item.slug}`}
                      className="group flex gap-3"
                    >
                      {item.coverImage && (
                        <img 
                          src={item.coverImage}
                          alt={item.title}
                          className="w-20 h-16 object-cover rounded flex-shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-neutral-900 line-clamp-2 text-sm group-hover:text-blue-800 transition-colors">
                          {item.title}
                        </h4>
                        <span className="text-xs text-neutral-400 mt-1 block">
                          {formatTimeAgo(item.publishedAt)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Sidebar Ads */}
            <AdRender zone="SIDEBAR_SKYSCRAPER" />
            <AdRender zone="SIDEBAR" />
          </aside>
        </div>
      </article>
    </div>
  );
};

export default NewsDetail;
