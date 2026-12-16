import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Loader2, Clock, User, Eye,
  ArrowLeft, BookOpen
} from 'lucide-react';
import { analyticsApi } from '../api/analyticsApi';
import { opinionApi } from '../api/opinionApi';
import ShareExportPanel from '../components/common/ShareExportPanel';
import CommentSection from '../components/comments/CommentSection';
import AdRender from '../components/ads/AdRender';
import { applyArticleSeoMeta, resetDefaultSeoMeta } from '../utils/seoMeta';

/**
 * Splits opinion HTML content at approximately the midpoint paragraph
 * and injects an INLINE_ARTICLE_MID ad between the two halves.
 */
const OpinionContentWithMidAd = ({ content }) => {
  const { firstHalf, secondHalf } = useMemo(() => {
    if (!content) return { firstHalf: '', secondHalf: '' };
    const blockTagRegex = /<\/(p|h[1-6]|div|ul|ol|blockquote|figure|table)>/gi;
    const matches = [...content.matchAll(blockTagRegex)];
    if (matches.length < 4) return { firstHalf: content, secondHalf: '' };
    const midIndex = Math.floor(matches.length / 2);
    const splitPos = matches[midIndex].index + matches[midIndex][0].length;
    return { firstHalf: content.slice(0, splitPos), secondHalf: content.slice(splitPos) };
  }, [content]);

  const cls = "prose prose-lg max-w-none";
  if (!secondHalf) return <div className={cls} dangerouslySetInnerHTML={{ __html: firstHalf }} />;
  return (
    <>
      <div className={cls} dangerouslySetInnerHTML={{ __html: firstHalf }} />
      <div className="my-8 not-prose"><AdRender zone="INLINE_ARTICLE_MID" /></div>
      <div className={cls} dangerouslySetInnerHTML={{ __html: secondHalf }} />
    </>
  );
};

const OpinionDetail = () => {
  const { slug, id } = useParams();
  const [opinion, setOpinion] = useState(null);
  const [shareLinks, setShareLinks] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (slug || id) {
      fetchOpinion();
    }
    return () => {
      resetDefaultSeoMeta();
    };
  }, [slug, id]);

  useEffect(() => {
    if (!opinion) return;
    const opinionSlug = opinion.slug || slug || id;
    const canonicalUrl = `${window.location.origin}/opinions/${opinionSlug}`;
    applyArticleSeoMeta({
      title: opinion.title,
      description: opinion.excerpt,
      content: opinion.content,
      coverImage: opinion.coverImage,
      url: canonicalUrl,
    });
  }, [opinion, slug, id]);

  const getSessionId = () => {
    let sessionId = localStorage.getItem('analytics_session_id');
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem('analytics_session_id', sessionId);
    }
    return sessionId;
  };

  const trackView = async (opinionId, title) => {
    try {
      // Simple detection: check if title contains Ethiopic characters
      const isAmharic = /[\u1200-\u137F]/.test(title || '');

      await analyticsApi.trackPageHit({
        entityType: 'OPINION',
        entityId: opinionId,
        sessionId: getSessionId(),
        referrer: document.referrer,
        language: isAmharic ? 'am' : 'en'
      });
    } catch (err) {
      console.error('Failed to track page view:', err);
    }
  };

  const handleShare = async (platform) => {
    try {
      await analyticsApi.trackShare({
        entityType: 'OPINION',
        entityId: opinion.id,
        platform: platform
      });
    } catch (err) {
      console.error('Failed to track share:', err);
    }
  };

  const fetchOpinion = async () => {
    try {
      setLoading(true);
      let data;
      
      if (slug) {
        data = await opinionApi.getOpinionBySlug(slug);
      } else if (id) {
        data = await opinionApi.getOpinionById(id);
      }
      
      setOpinion(data);
      
      // Increment view count
      if (data?.id) {
        opinionApi.incrementView(data.id).catch(console.error);
        trackView(data.id, data.title);
        
        // Fetch share links from backend
        opinionApi.getShareLinks(data.id)
          .then(links => setShareLinks(links))
          .catch(err => {
            console.error('Failed to fetch share links:', err);
            setShareLinks({});
          });
      }
    } catch (err) {
      setError('Opinion not found');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = async () => {
    try {
      const blob = await opinionApi.exportToPdf(opinion.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${opinion.slug}.pdf`;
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
      const blob = await opinionApi.exportToWord(opinion.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${opinion.slug}.docx`;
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
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50">
        <div className="bg-white border-b">
          <div className="container-fluid py-4">
            <div className="skeleton h-5 w-36" />
          </div>
        </div>
        <div className="container-fluid py-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-3 bg-white rounded-xl shadow-sm p-6 sm:p-10 space-y-4">
              <div className="skeleton h-56 sm:h-72 w-full" />
              <div className="skeleton h-9 w-4/5" />
              <div className="skeleton h-4 w-48" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-5/6" />
            </div>
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
                <div className="skeleton h-6 w-32" />
                <div className="skeleton h-16 w-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !opinion) {
    return (
      <div className="container-fluid py-16 text-center">
        <BookOpen className="w-16 h-16 text-neutral-300 mx-auto mb-4" />
        <h2 className="text-xl sm:text-2xl font-display font-bold text-neutral-900 mb-2">
          Opinion Not Found
        </h2>
        <p className="text-neutral-600 mb-6">{error}</p>
        <Link to="/opinions" className="btn btn-primary">
          Browse All Opinions
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container-fluid py-3">
          <Link 
            to="/opinions" 
            className="inline-flex items-center min-h-[44px] text-primary-600 hover:text-primary-700 font-medium"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Opinions
          </Link>
        </div>
      </div>

      <article className="container-fluid py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 min-w-0">
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              {/* Cover Image */}
              {opinion.coverImage && (
                <div className="w-full aspect-[16/9] sm:h-64 lg:h-80 overflow-hidden">
                  <img 
                    src={opinion.coverImage} 
                    alt={opinion.title}
                    className="w-full h-full object-cover"
                    onError={(e) => e.target.parentElement.style.display = 'none'}
                  />
                </div>
              )}
              
              <div className="p-4 sm:p-6 lg:p-10">
                {/* Title */}
                <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-neutral-900 mb-4 sm:mb-6 leading-tight break-words">
                  {opinion.title}
                </h1>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-4 text-neutral-500 text-sm mb-6 pb-6 border-b">
                <span className="flex items-center">
                  <Clock className="w-4 h-4 mr-1" />
                  {formatDate(opinion.publishedAt)}
                </span>
                {opinion.viewCount > 0 && (
                  <span className="flex items-center">
                    <Eye className="w-4 h-4 mr-1" />
                    {opinion.viewCount} views
                  </span>
                )}
                {opinion.isFeatured && (
                  <span className="category-tag bg-secondary-100 text-secondary-700">
                    Featured
                  </span>
                )}
              </div>

              {/* Inline Share (compact) */}
              <div className="mb-8">
                <ShareExportPanel 
                  shareLinks={shareLinks}
                  title={opinion.title}
                  excerpt={opinion.excerpt}
                  url={`${window.location.origin}/opinions/${opinion.slug || slug || id}`}
                  entityType="opinions"
                  entityId={opinion.id}
                  slug={opinion.slug || slug || id}
                  onShare={handleShare}
                  compact
                />
              </div>

              {/* Inline Article Top Ad */}
              <div className="mb-6">
                <AdRender zone="INLINE_ARTICLE_TOP" />
              </div>

              {/* Content */}
              <OpinionContentWithMidAd content={opinion.content} />

              {/* Inline Article Bottom Ad */}
              <div className="mt-8">
                <AdRender zone="INLINE_ARTICLE_BOTTOM" />
                <AdRender zone="IN_ARTICLE" />
              </div>
              </div>
            </div>
            {/* Comments Section */}
            <CommentSection articleId={opinion.id} type="opinion" />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Author Card */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <h3 className="font-display font-bold text-lg mb-4">About the Author</h3>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center">
                  {opinion.author?.profilePic ? (
                    <img 
                      src={opinion.author.profilePic} 
                      alt={opinion.author.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-7 h-7 text-primary-600" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-neutral-900">
                    {opinion.author?.fullName || 'Anonymous'}
                  </p>
                  {opinion.author?.expertiseField && (
                    <p className="text-sm text-primary-600">
                      {opinion.author.expertiseField}
                    </p>
                  )}
                </div>
              </div>
              {opinion.author?.affiliation && (
                <p className="text-sm text-neutral-600 mb-2">
                  <strong>Affiliation:</strong> {opinion.author.affiliation}
                </p>
              )}
              {opinion.author?.bio && (
                <p className="text-sm text-neutral-600">{opinion.author.bio}</p>
              )}
            </div>

            {/* Share & Export Panel */}
            <ShareExportPanel 
              shareLinks={shareLinks}
              onExportPdf={handleExportPdf}
              onExportWord={handleExportWord}
              title={opinion.title}
              excerpt={opinion.excerpt}
              url={`${window.location.origin}/opinions/${opinion.slug || slug || id}`}
              entityType="opinions"
              entityId={opinion.id}
              slug={opinion.slug || slug || id}
            />

            {/* Sidebar Ads */}
            <AdRender zone="SIDEBAR_SKYSCRAPER" />
            <AdRender zone="SIDEBAR" />
          </div>
        </div>
      </article>
    </div>
  );
};

export default OpinionDetail;

