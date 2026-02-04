import { useState, useEffect } from 'react';
import adApi from '../../api/adApi';
import { ExternalLink } from 'lucide-react';

// Backend base URL
const BACKEND_URL = '';

const getFullUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `${BACKEND_URL}${path}`;
};

const AdRender = ({ zone, className = "" }) => {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(true);

  useEffect(() => {
    const loadAd = async () => {
      setLoading(true);
      const data = await adApi.fetchAd(zone);
      setAd(data);
      setLoading(false);
    };
    loadAd();
  }, [zone]);

  const handleClick = () => {
    if (ad && ad.id) {
      adApi.trackClick(ad.id);
    }
  };

  if (loading) return null; // Or a placeholder if desired
  if (!ad) return null;

  // === RENDER BASED ON TYPE ===

  // 1. POPUP / INTERSTITIAL
  if (ad.adType === 'INTERSTITIAL' || zone === 'POPUP') {
      if (!showPopup) return null;

      return (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in zoom-in duration-300">
              <div className="relative bg-white p-2 rounded-xl shadow-2xl max-w-lg w-full">
                  <button 
                      onClick={(e) => { e.preventDefault(); setShowPopup(false); }}
                      className="absolute -top-3 -right-3 bg-red-600 text-white p-1 rounded-full shadow-md hover:bg-red-700 z-10"
                  >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                  <a 
                      href={ad.targetUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      onClick={handleClick}
                      className="block overflow-hidden rounded-lg"
                  >
                        {ad.imageUrl ? (
                            <img src={getFullUrl(ad.imageUrl)} alt={ad.title} className="w-full h-auto object-contain max-h-[80vh]" />
                        ) : (
                             <div className="p-8 text-center text-neutral-500">Ad Content</div>
                        )}
                  </a>
                  <div className="text-center mt-2 text-xs text-neutral-400 uppercase tracking-widest">Advertisement</div>
              </div>
          </div>
      );
  }

  // 2. DISPLAY IMAGE (Banner, Sidebar)
  if (ad.adType === 'DISPLAY_IMAGE') {
    return (
      <div className={`relative group overflow-hidden ${className}`}>
        <a 
          href={ad.targetUrl} 
          target="_blank" 
          rel="noopener noreferrer"
          onClick={handleClick}
          className="block"
        >
          <img 
            src={getFullUrl(ad.imageUrl)} 
            alt={ad.title} 
            className="w-full h-auto object-cover"
          />
          <div className="absolute top-0 right-0 bg-black/50 text-white text-[10px] px-1">Ad</div>
        </a>
      </div>
    );
  }

  // 2. VIDEO AD
  if (ad.adType === 'VIDEO') {
    return (
      <div className={`relative ${className}`}>
         <video 
            src={getFullUrl(ad.videoUrl)} 
            controls 
            className="w-full h-auto"
            onPlay={handleClick} // Naive click/interact tracking
         />
         <div className="absolute top-0 right-0 bg-black/50 text-white text-[10px] px-1">Ad</div>
      </div>
    );
  }

  // 3. PROGRAMMATIC / SCRIPT (AdSense)
  if (ad.adType === 'DISPLAY_SCRIPT') {
    return (
       <div className={`w-full overflow-hidden ${className}`}>
           <div dangerouslySetInnerHTML={{ __html: ad.scriptContent }} />
       </div>
    );
  }

  // 4. NATIVE AD (Styled to look like content)
  if (ad.adType === 'NATIVE') {
    return (
      <a 
        href={ad.targetUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`flex gap-4 p-4 bg-neutral-50 border border-neutral-200 rounded-lg hover:bg-neutral-100 transition-colors ${className}`}
      >
        {ad.imageUrl && (
            <img src={getFullUrl(ad.imageUrl)} alt={ad.heading} className="w-24 h-24 object-cover rounded shadow-sm flex-shrink-0" />
        )}
        <div className="flex-1">
            <div className="flex justify-between items-start mb-1">
                <span className="text-[10px] font-bold text-neutral-500 uppercase border border-neutral-300 px-1 rounded">Sponsored</span>
            </div>
            <h4 className="font-bold text-neutral-900 mb-1 leading-tight">{ad.heading}</h4>
            <p className="text-sm text-neutral-600 line-clamp-2 mb-2">{ad.description}</p>
            {ad.ctaText && (
                <span className="text-xs font-bold text-primary-600 flex items-center gap-1">
                    {ad.ctaText} <ExternalLink className="w-3 h-3" />
                </span>
            )}
        </div>
      </a>
    );
  }

  return null;
};

export default AdRender;
