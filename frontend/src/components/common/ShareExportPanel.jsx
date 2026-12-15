import { useState } from 'react';
import { 
  Share2, Facebook, Twitter, Linkedin, MessageCircle,
  Link as LinkIcon, FileText, Download, Check, X
} from 'lucide-react';

/**
 * Reusable Share & Export Panel Component
 * @param {Object} props
 * @param {Object} props.shareLinks - Object with social share URLs (facebook, twitter, linkedin, whatsapp, telegram, email)
 * @param {Function} props.onExportPdf - Function to handle PDF export
 * @param {Function} props.onExportWord - Function to handle Word export
 * @param {string} props.title - Article title for sharing
 * @param {boolean} props.compact - Use compact layout (inline buttons)
 */
const ShareExportPanel = ({ 
  shareLinks = {}, 
  onExportPdf, 
  onExportWord,
  onShare,
  title = 'Share this article',
  compact = false 
}) => {
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(null);

  const handleShareClick = (platform) => {
    if (onShare) {
      onShare(platform);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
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

  // Generate fallback share links if not provided
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(title);

  const safeShareLinks = shareLinks || {};
  
  const socialLinks = {
    facebook: safeShareLinks.facebook || `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
    twitter: safeShareLinks.twitter || `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
    linkedin: safeShareLinks.linkedin || `https://www.linkedin.com/shareArticle?mini=true&url=${encodedUrl}&title=${encodedTitle}`,
    whatsapp: safeShareLinks.whatsapp || `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    telegram: safeShareLinks.telegram || `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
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
          title="Share on Twitter"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-4 h-4" />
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
      <div className="grid grid-cols-5 gap-2 mb-4">
        <a 
          href={socialLinks.facebook} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('FACEBOOK')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 sm:p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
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
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 sm:p-3 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors"
          title="Twitter"
          aria-label="Share on Twitter"
        >
          <Twitter className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.linkedin} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('LINKEDIN')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 sm:p-3 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition-colors"
          title="LinkedIn"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="w-5 h-5" />
        </a>
        <a 
          href={socialLinks.whatsapp} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={() => handleShareClick('WHATSAPP')}
          className="flex flex-col items-center justify-center min-h-[44px] p-2.5 sm:p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
          title="WhatsApp"
          aria-label="Share on WhatsApp"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
        <button 
          type="button"
          onClick={copyLink}
          className={`flex flex-col items-center justify-center min-h-[44px] p-2.5 sm:p-3 rounded-lg transition-colors ${
            copied 
              ? 'bg-green-500 text-white' 
              : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
          }`}
          title={copied ? 'Copied!' : 'Copy link'}
        >
          {copied ? <Check className="w-5 h-5" /> : <LinkIcon className="w-5 h-5" />}
        </button>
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
