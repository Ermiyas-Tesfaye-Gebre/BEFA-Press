import { useState } from 'react';
import { 
  Share2, Facebook, Twitter, Linkedin, MessageCircle, Send,
  Link as LinkIcon, FileText, Download, Check, Copy
} from 'lucide-react';
import { stripHtmlToText } from '../../utils/seoMeta';

/**
 * Reusable Share & Export Panel Component
 * @param {Object} props
 * @param {Object} props.shareLinks - Object with social share URLs (facebook, twitter, linkedin, whatsapp, telegram, email, copyLink, copyShareText)
 * @param {Function} props.onExportPdf - Function to handle PDF export
 * @param {Function} props.onExportWord - Function to handle Word export
 * @param {string} props.title - Article title for sharing
 * @param {string} props.excerpt - Article excerpt/summary for formatted share text
 * @param {string} props.url - Canonical article URL
 * @param {boolean} props.compact - Use compact layout (inline buttons)
 */
const ShareExportPanel = ({ 
  shareLinks = {}, 
  onExportPdf, 
  onExportWord,
  onShare,
  title = 'Share this article',
  excerpt = '',
  url = '',
  entityType = 'news',
  entityId = null,
  slug = '',
  compact = false 
}) => {
  const [copied, setCopied] = useState(false);
  const [copiedPost, setCopiedPost] = useState(false);
  const [exporting, setExporting] = useState(null);

  const safeShareLinks = shareLinks || {};
  const rawApiBase = import.meta.env.VITE_API_BASE_URL || '';
  const apiOrigin = rawApiBase
    ? rawApiBase.replace(/\/+$/, '').replace(/\/api\/v1$/, '')
    : (typeof window !== 'undefined' ? window.location.origin : 'https://befapress-api.onrender.com');
  const routeKey = slug || (entityId !== null && entityId !== undefined ? String(entityId) : '');
  const fallbackShareUrl = routeKey
    ? `${apiOrigin}/share/${entityType}/${encodeURIComponent(routeKey)}`
    : (url || (typeof window !== 'undefined' ? window.location.href : ''));
  const shareTargetUrl = safeShareLinks.shareUrl || safeShareLinks.copyLink || fallbackShareUrl;
  const copyUrl = safeShareLinks.copyLink || shareTargetUrl;
  const cleanExcerpt = stripHtmlToText(excerpt, 180);
  const formattedShareText = safeShareLinks.shareText || (cleanExcerpt ? `${title}\n\n${cleanExcerpt}` : title);
  const copyPostText = safeShareLinks.copyShareText || `${formattedShareText}\n\n${copyUrl}`;

  const handleShareClick = (platform) => {
    if (onShare) {
      onShare(platform);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(copyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const copyFormattedShare = async () => {
    try {
      await navigator.clipboard.writeText(copyPostText);
      setCopiedPost(true);
      setTimeout(() => setCopiedPost(false), 2000);
    } catch (err) {
      console.error('Failed to copy share post:', err);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || !navigator.share) return;
    try {
      await navigator.share({
        title,
        text: cleanExcerpt || title,
        url: shareTargetUrl,
      });
      handleShareClick('NATIVE');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.error('Native share failed:', err);
      }
    }
  };

  const handleExport = async (format) => {
    setExporting(format);
    try {
      if (format === 'pdf' && onExportPdf) {
        await onExportPdf();
      } else if (format === 'word' && onExportWord) {
        await onExportWord();
      }
    } finally {
      setExporting(null);
    }
  };

  const encodedTargetUrl = encodeURIComponent(shareTargetUrl);
  const encodedShareText = encodeURIComponent(formattedShareText);
  const encodedWhatsApp = encodeURIComponent(`${formattedShareText}\n\n${shareTargetUrl}`);

  const socialLinks = {
    facebook: safeShareLinks.facebook || `https://www.facebook.com/sharer/sharer.php?u=${encodedTargetUrl}&quote=${encodedShareText}`,
    twitter: safeShareLinks.twitter || `https://twitter.com/intent/tweet?url=${encodedTargetUrl}&text=${encodedShareText}`,
    linkedin: safeShareLinks.linkedin || `https://www.linkedin.com/sharing/share-offsite/?url=${encodedTargetUrl}`,
    whatsapp: safeShareLinks.whatsapp || `https://api.whatsapp.com/send?text=${encodedWhatsApp}`,
    telegram: safeShareLinks.telegram || `https://t.me/share/url?url=${encodedTargetUrl}&text=${encodedShareText}`,
  };

  if (compact) {
    // Compact inline layout
    return (
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <span className="text-sm text-neutral-500 mr-1">Share:</span>
        <a 
          href={socialLinks.facebook} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('FACEBOOK')}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          title="Share on Facebook"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-4 h-4" />
        </a>
        <a 
          href={socialLinks.twitter} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('TWITTER')}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-sky-500 hover:bg-sky-50 rounded-lg transition-colors"
          title="Share on X (Twitter)"
          aria-label="Share on X (Twitter)"
        >
          <Twitter className="w-4 h-4" />
        </a>
        <a 
          href={socialLinks.telegram} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('TELEGRAM')}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-sky-600 hover:bg-sky-50 rounded-lg transition-colors"
          title="Share on Telegram"
          aria-label="Share on Telegram"
        >
          <Send className="w-4 h-4" />
        </a>
        <a 
          href={socialLinks.whatsapp} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('WHATSAPP')}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
          title="Share on WhatsApp"
          aria-label="Share on WhatsApp"
        >
          <MessageCircle className="w-4 h-4" />
        </a>
        <a 
          href={socialLinks.linkedin} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('LINKEDIN')}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
          title="Share on LinkedIn"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="w-4 h-4" />
        </a>
        <button 
          type="button"
          onClick={copyLink}
          className="min-w-[40px] min-h-[40px] sm:min-w-[44px] sm:min-h-[44px] inline-flex items-center justify-center text-neutral-600 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
          title={copied ? 'Copied!' : 'Copy link'}
          aria-label={copied ? 'Copied link' : 'Copy link'}
        >
          {copied ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
        </button>
      </div>
    );
  }

  // Full panel layout
  return (
    <div className="bg-white rounded-xl shadow-sm p-5 sm:p-6">
      <h3 className="font-display font-bold text-lg mb-4 flex items-center">
        <Share2 className="w-5 h-5 mr-2 text-primary-600" />
        Share & Export
      </h3>
      
      {/* Share Buttons */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
        <a 
          href={socialLinks.facebook} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('FACEBOOK')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          title="Facebook"
          aria-label="Share on Facebook"
        >
          <Facebook className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.twitter} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('TWITTER')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          title="X (Twitter)"
          aria-label="Share on X (Twitter)"
        >
          <Twitter className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.telegram} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('TELEGRAM')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
          title="Telegram"
          aria-label="Share on Telegram"
        >
          <Send className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.whatsapp} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('WHATSAPP')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          title="WhatsApp"
          aria-label="Share on WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.linkedin} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('LINKEDIN')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
          title="LinkedIn"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="w-5 h-5" />
        </a>
        <button 
          type="button"
          onClick={copyLink}
          className={`flex flex-col items-center justify-center min-h-[44px] p-2.5 rounded-lg transition-colors ${
            copied 
              ? 'bg-green-500 text-white' 
              : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
          }`}
          title={copied ? 'Copied link!' : 'Copy link'}
          aria-label={copied ? 'Copied link' : 'Copy link'}
        >
          {copied ? <Check className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
        </button>
      </div>

      {/* Formatted Copy Share & Native Share */}
      <div className="flex flex-col gap-2 mb-4">
        <button
          type="button"
          onClick={copyFormattedShare}
          className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2"
        >
          {copiedPost ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
          {copiedPost ? 'Copied Headline, Excerpt & Link!' : 'Copy Post Text & Link'}
        </button>
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="w-full min-h-[44px] px-3 py-2 text-sm font-medium rounded-lg bg-blue-50 text-blue-900 hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Share via Device
          </button>
        )}
      </div>

      {/* Export Buttons */}
      {(onExportPdf || onExportWord) && (
        <div className="space-y-2 pt-4 border-t border-neutral-100">
          <p className="text-sm text-neutral-500 mb-2">Download article:</p>
          {onExportPdf && (
            <button 
              onClick={() => handleExport('pdf')}
              disabled={exporting === 'pdf'}
              className="w-full btn btn-secondary flex items-center justify-center disabled:opacity-50"
            >
              {exporting === 'pdf' ? (
                <Download className="w-4 h-4 mr-2 animate-bounce" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              {exporting === 'pdf' ? 'Downloading...' : 'Export as PDF'}
            </button>
          )}
          {onExportWord && (
            <button 
              onClick={() => handleExport('word')}
              disabled={exporting === 'word'}
              className="w-full btn btn-secondary flex items-center justify-center disabled:opacity-50"
            >
              {exporting === 'word' ? (
                <Download className="w-4 h-4 mr-2 animate-bounce" />
              ) : (
                <FileText className="w-4 h-4 mr-2" />
              )}
              {exporting === 'word' ? 'Downloading...' : 'Export as Word'}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ShareExportPanel;
